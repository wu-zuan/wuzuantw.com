const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const { execFileSync } = require('child_process');
const { loadDiscoverData } = require('./lib/site-data');
const { buildInkFonts, collectScriptText } = require('./lib/fonts');

const viewsDir = path.join(__dirname, 'views');
const publicDir = path.join(__dirname, 'public');
const distDir = path.join(__dirname, 'dist');

function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (let entry of entries) {
        let srcPath = path.join(src, entry.name);
        let destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function formatTaipeiTime(date) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Taipei',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(date);
    const value = Object.fromEntries(parts.map(part => [part.type, part.value]));

    return `${value.year}/${value.month}/${value.day} ${value.hour}:${value.minute}:${value.second}`;
}

function git(...args) {
    return execFileSync('git', args, { cwd: __dirname, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

// Cloudflare may clone with a shallow history, which would make every file
// look like it was last touched by the newest commit.
function ensureFullHistory() {
    try {
        if (git('rev-parse', '--is-shallow-repository') === 'true') {
            console.log('Shallow clone detected, fetching full git history...');
            git('fetch', '--unshallow', '--quiet');
        }
    } catch (err) {
        console.warn('Could not fetch full git history:', err.message);
    }
}

// Date of the newest commit that touched any of the given paths, or null.
function lastCommitDate(paths) {
    try {
        const iso = git('log', '-1', '--format=%cI', '--', ...paths);
        return iso ? new Date(iso) : null;
    } catch (err) {
        return null;
    }
}

// Files that make up each page. Shared CSS/JS is left out on purpose, so a
// site-wide tweak does not bump every page's "last updated".
const sharedViewDeps = ['views/partials'];
const pages = {
    index: { view: 'index', outputs: ['index.html'], deps: ['views/index.ejs', ...sharedViewDeps] },
    discover: {
        view: 'discover',
        outputs: ['discover/index.html'],
        // The page has four views (menu / singers / wishlist / goals) that each show their own
        // "last updated". Inner views only react to their own content; the menu also
        // follows the inner views, but never the other way round.
        scopes: {
            home: ['views/discover.ejs', ...sharedViewDeps],
            singers: ['data/singers.json', 'public/images/singers'],
            wishlist: ['data/wishlist.json', 'public/images/wishlist'],
            goals: ['data/goals.json']
        }
    },
    pterodactyl: {
        view: 'project-pterodactyl',
        outputs: ['project-pterodactyl.html', 'project/pterodactyl-bot/index.html'],
        deps: ['views/project-pterodactyl.ejs', ...sharedViewDeps]
    }
};

const LIVE_TIME = { mode: 'live', iso: '', display: '正在同步本機時間…', source: '本機即時' };

function describeTime(date, label, builtAt) {
    let source = '此頁面最近一次修改';
    if (!date) {
        console.warn(`No git history for ${label}; falling back to build time.`);
        date = builtAt;
        source = 'Cloudflare 建置時間';
    }
    return { mode: 'build', iso: date.toISOString(), display: formatTaipeiTime(date), source };
}

function pageUpdateTime(page, isCloudflareBuild, builtAt) {
    // Local builds stay live so `wrangler dev` behaves like the Express dev server.
    if (!isCloudflareBuild) return LIVE_TIME;
    return describeTime(lastCommitDate(page.deps), page.view, builtAt);
}

function scopedUpdateTimes(page, isCloudflareBuild, builtAt) {
    if (!isCloudflareBuild) return { home: LIVE_TIME, singers: LIVE_TIME, wishlist: LIVE_TIME, goals: LIVE_TIME };

    const own = lastCommitDate(page.scopes.home);
    const singers = lastCommitDate(page.scopes.singers);
    const wishlist = lastCommitDate(page.scopes.wishlist);
    const goals = lastCommitDate(page.scopes.goals);
    const known = [own, singers, wishlist, goals].filter(Boolean);
    const newest = known.length ? new Date(Math.max(...known)) : null;
    return {
        home: describeTime(newest, `${page.view} (menu)`, builtAt),
        singers: describeTime(singers, `${page.view} (singers)`, builtAt),
        wishlist: describeTime(wishlist, `${page.view} (wishlist)`, builtAt),
        goals: describeTime(goals, `${page.view} (goals)`, builtAt)
    };
}

async function renderPage(view, templateData) {
    return ejs.renderFile(path.join(viewsDir, `${view}.ejs`), templateData);
}

function writePage(destRelativePath, html) {
    const destPath = path.join(distDir, destRelativePath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, html, 'utf-8');
}

async function main() {
    console.log('Starting build process...');

    // Cloudflare Pages and Workers Builds expose different CI flags. Local
    // builds stay live so `wrangler dev` behaves like the Express dev server.
    const builtAt = new Date();
    const isCloudflareBuild = process.env.CF_PAGES === '1' || process.env.WORKERS_CI === '1';
    if (isCloudflareBuild) ensureFullHistory();
    const timeFor = page => {
        if (!page.scopes) return { updateTime: pageUpdateTime(page, isCloudflareBuild, builtAt) };
        const updateTimes = scopedUpdateTimes(page, isCloudflareBuild, builtAt);
        return { updateTime: updateTimes.home, updateTimes };
    };

    if (fs.existsSync(distDir)) {
        console.log('Cleaning existing dist directory...');
        fs.rmSync(distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(distDir, { recursive: true });

    console.log('Copying static assets...');
    if (fs.existsSync(publicDir)) {
        copyDir(publicDir, distDir);
    }

    const discoverData = loadDiscoverData();
    const jobs = Object.values(pages).map(page => ({
        page,
        data: { ...timeFor(page), ...(page.view === 'discover' ? discoverData : {}) }
    }));

    try {
        // Pass 1: render everything to learn which characters the site uses.
        let siteText = collectScriptText();
        for (const { page, data } of jobs) {
            siteText += '\n' + await renderPage(page.view, { ...data, fonts: { preload: [] } });
        }

        // Cut the full Wuzuan Ink fonts down to exactly those characters.
        const fonts = await buildInkFonts(siteText, distDir);

        // Pass 2: render again, now that the hashed font URLs are known.
        for (const { page, data } of jobs) {
            const html = await renderPage(page.view, { ...data, fonts });
            for (const output of page.outputs) {
                console.log(`Compiling ${page.view}.ejs -> ${output}...`);
                writePage(output, html);
            }
        }
    } catch (err) {
        console.error('Build failed:', err);
        process.exit(1);
    }

    console.log('Build completed successfully!');
}

main();
