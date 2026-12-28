import { getBirthdayState } from './birthday.mjs';
import { createStage } from './film-stage.mjs';
import { artOf, numeral, together } from './gem-art.mjs';
import { colourText } from './ink.mjs';
import { ageNow, begin, cheer, eveningOf, ignite } from './party.mjs';
import { skyAt } from './sky.mjs';
import { easeWeather, watchWeather, weatherNow } from './weather.mjs';

const SUBJECTS = '.feature-card, .singer-card, .wish-card, .discover-choice';
const CROWD = 24;
const TURN = .5;
const GEM = { height: 4.85, breadth: 9.45 };
const BASE = { roll: 0, turn: -.07, key: 1, core: 1, flash: 0, facing: Math.PI / 2, stride: 0, figure: [-.38, 4.6], streak: 0, run: 0, bolt: 0, strike: 0, letters: [6, 4, 6, 0] };

const canvas = document.querySelector('.film-stage canvas');
const backdrop = document.querySelector('.film-stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const upright = window.matchMedia('(max-aspect-ratio: 1/1)');
const flow = [Date.now() / 3600000 % 1000 * .6, Date.now() / 3600000 % 1000 * .18];
const crowds = new Map();
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = value => value * value * (3 - 2 * value);
const lerp = (a, b, amount) => a + (b - a) * amount;

let stage = null;
let sky = null;
let weather = null;
let quality = 1;
let frameCost = 16;
let frames = 0;
let time = 0;
let lastFrame = 0;
let glide = 0;
let slot = 0;
let turn = 0;
let turning = false;
let busy = false;
let engraved = null;
let lit = 0;
let pointed = null;
let celebrating = getBirthdayState().isBirthday;

try {
    stage = createStage(canvas);
} catch (error) {
    console.error(error);
}

function resize() {
    const { innerWidth: width, innerHeight: height } = window;
    const sharp = Math.max(1.5, Math.sqrt(1.5e6 / (width * height)));
    const ratio = Math.min(window.devicePixelRatio || 1, sharp) * quality;
    stage.resize(Math.round(width * ratio), Math.round(height * ratio));
}

function tuneQuality(delta) {
    frameCost = lerp(frameCost, delta * 1000, .06);
    frames += 1;
    if (frames < (frameCost > 45 ? 6 : 50) || frameCost < 24 || quality <= .4) return;
    quality = Math.max(.4, quality * (frameCost > 45 ? .6 : .8));
    frames = 0;
    frameCost = 16;
    resize();
}

function crowdOf(scope, key) {
    if (!crowds.has(key)) {
        const arts = [...scope.querySelectorAll(SUBJECTS)].map(artOf).filter(Boolean).slice(0, CROWD);
        crowds.set(key, arts.length > 1 ? together(key, arts) : arts[0] ?? null);
    }
    return crowds.get(key);
}

function artHere() {
    if (pointed?.matches('.discover-choice')) {
        const target = pointed.getAttribute('href');
        const crowd = crowdOf(document.querySelector(target), target);
        if (crowd) return crowd;
    }
    const own = pointed && artOf(pointed);
    if (own) return own;
    const view = document.documentElement.dataset.view ?? 'page';
    const scope = view === 'page' ? document.querySelector('main') : document.getElementById(view);
    return (scope && crowdOf(scope, view === 'page' ? view : `#${view}`)) ?? (celebrating ? numeral(String(ageNow())) : null);
}

async function engrave(art) {
    busy = true;
    engraved = art.key;
    try {
        stage.engrave(1 - slot, await art.draw());
        turning = true;
    } catch (error) {
        console.error(error);
    }
    busy = false;
}

function finishTurn() {
    slot = 1 - slot;
    turn = 0;
    turning = false;
}

function showArt(delta) {
    const art = artHere();
    if (art && !busy && !turning && art.key !== engraved) engrave(art);
    if (turning) turn += delta / TURN;
    if (turn >= 1) finishTurn();
    const strength = !art || !engraved ? 0 : art.key.startsWith('numeral') ? .62 : 1;
    lit = lerp(lit, strength, 1 - Math.exp(-delta * 3));
    return [slot, clamp(turn), lit, .9];
}

function headingOf(eye, look) {
    const way = look.map((value, axis) => value - eye[axis]);
    const size = Math.hypot(...way);
    return way.map(value => value / size);
}

function frameAside(aspect) {
    const { scrollHeight } = document.documentElement;
    const gone = clamp(glide / Math.max(1, scrollHeight - window.innerHeight));
    return {
        eye: [lerp(-2.4, 4.6, smooth(gone)), lerp(2.2, 2.7, gone), 20],
        aim: [0, 4.55, 0],
        lens: 1.72 * (1 - .3 * clamp((1.5 - aspect) / .4)),
        shift: [-.57 * aspect, -.26],
        exposure: .8 * (1 - sky.day * .5),
        dust: .22,
    };
}

function frameUpright() {
    const { innerWidth: width, innerHeight: height } = window;
    const away = smooth(clamp((glide / height - .08) / .5));
    const eye = [0, 3, 20];
    const heart = [0, GEM.height, 0];
    const facing = headingOf(eye, [9, 5.6, 0]);
    const front = headingOf(eye, heart).map((value, axis) => lerp(value, facing[axis], away));
    const breadth = Math.min(width * .84, height * .42);
    backdrop.style.setProperty('--hush', (away * Math.min(.72, .5 + sky.day * .3)).toFixed(3));
    return {
        eye,
        aim: eye.map((value, axis) => value + front[axis] * 20),
        lens: lerp(2 * breadth / height * Math.hypot(...eye) / GEM.breadth, 1.35, away),
        shift: [0, lerp(1 - 2 * (height * .29 - glide) / height, 0, away)],
        exposure: 1,
        dust: 1,
    };
}

function followSky(delta) {
    const now = Date.now();
    celebrating = getBirthdayState().isBirthday;
    weather = weather ? easeWeather(weather, weatherNow(), delta) : weatherNow();
    sky = skyAt(celebrating ? eveningOf(now) : now, weather, now);
    colourText(sky);
    flow[0] -= (weather.wind[0] * .07 + Math.sign(weather.wind[0] || 1) * .05) * delta;
    flow[1] -= weather.wind[1] * .07 * delta;
}

function draw(delta) {
    followSky(delta);
    const view = {
        ...BASE,
        ...(upright.matches ? frameUpright() : frameAside(window.innerWidth / window.innerHeight)),
        sky,
        flow,
        second: reducedMotion.matches ? 45.99 : Date.now() / 1000 % 60,
        show: showArt(delta),
        party: !celebrating || reducedMotion.matches ? 0 : upright.matches ? .65 : .38,
    };
    ignite(view, time);
    stage.render(view, reducedMotion.matches ? 16 : time);
    canvas.classList.add('is-ready');
}

function drawStill() {
    if (!stage || !reducedMotion.matches) return;
    glide = window.scrollY;
    draw(10);
}

function tick(now) {
    if (reducedMotion.matches) return drawStill();
    requestAnimationFrame(tick);
    const elapsed = Math.max(0, now - lastFrame) / 1000;
    const delta = Math.min(elapsed, .1);
    lastFrame = now;
    time += delta;
    if (stage.isLost()) return;
    glide = lerp(glide, window.scrollY, 1 - Math.exp(-delta * 7));
    draw(delta);
    tuneQuality(Math.min(elapsed, .5));
}

function start() {
    glide = window.scrollY;
    lastFrame = performance.now();
    begin(time, .6);
    requestAnimationFrame(tick);
}

if (stage) {
    resize();
    window.addEventListener('resize', () => {
        resize();
        drawStill();
    });
    window.addEventListener('scroll', drawStill, { passive: true });
    window.addEventListener('hashchange', () => {
        pointed = null;
        glide = 0;
        cheer(time);
        drawStill();
    });
    document.addEventListener('pointerover', event => {
        if (event.pointerType !== 'mouse') return;
        pointed = event.target.closest(SUBJECTS);
        drawStill();
    });
    setInterval(drawStill, 1000);
    reducedMotion.addEventListener('change', start);
    watchWeather(drawStill);
    stage.ready.then(start);
} else {
    document.documentElement.classList.add('film-still');
}
