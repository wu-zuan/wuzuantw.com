const express = require('express');
const path = require('path');
const { loadDiscoverData } = require('./lib/site-data');
const { buildInkFonts, collectSourceText } = require('./lib/fonts');
const app = express();
const PORT = 3001;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Same caching rules as public/_headers: hashed fonts are immutable, CSS/JS are
// revalidated every time (so no ?v= suffixes are needed), the rest lasts a day.
function setCacheHeaders(res, filePath) {
    const normalized = filePath.split(path.sep).join('/');
    if (normalized.includes('/fonts/ink/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (/\.(css|js|mjs)$/.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    } else {
        res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
    }
}

// Wuzuan Ink is cut down to the site's characters at startup (like `npm run build`).
const fontCacheDir = path.join(__dirname, '.cache', 'fonts');
const fontsReady = buildInkFonts(collectSourceText(), fontCacheDir);
fontsReady.catch(err => console.error(err.message));

app.use(express.static(fontCacheDir, { setHeaders: setCacheHeaders }));
app.use(express.static(path.join(__dirname, 'public'), { setHeaders: setCacheHeaders }));

const liveUpdateTime = {
    mode: 'live',
    iso: '',
    display: '正在同步本機時間…',
    source: '本機即時'
};

const page = (view, getData = () => ({})) => async (req, res, next) => {
    try {
        res.render(view, { updateTime: liveUpdateTime, fonts: await fontsReady, ...getData() });
    } catch (err) {
        next(err);
    }
};

app.get('/weather.json', async (req, res) => {
    try {
        const { taoyuanWeather } = await import('./lib/weather.mjs');
        res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=1800').json(await taoyuanWeather());
    } catch (error) {
        console.error(error.message);
        res.sendStatus(502);
    }
});
app.get('/', page('index'));
app.get('/discover', page('discover', loadDiscoverData));
app.get('/project/pterodactyl-bot', page('project-pterodactyl'));

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
