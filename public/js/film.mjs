import { getBirthdayState } from './birthday.mjs';
import { createStage } from './film-stage.mjs';
import { skyAt, sunHeight } from './sky.mjs';
import { easeWeather, watchWeather, weatherNow } from './weather.mjs';
import { sceneOf } from './works.mjs';
import { artOf, numeral, reflection, together } from './gem-art.mjs';
import { colourText, paint } from './ink.mjs';
import { ageNow, begin, cheer, eveningOf, ignite } from './party.mjs';

const SPIN = 6000;
const SETTLE = 450;
const PATIENCE = 12000;
const DAY = 86400000;
const OPENING = 2.8;
const QUICK = .55;
const SNAP = .3;
const WORKS = [
    { middle: 0, breadth: 1.08, tall: 345 },
    { middle: -.02, breadth: 1.34, tall: 248 },
    { middle: .08, breadth: 1.32, tall: 262 },
    { middle: .04, breadth: 1.24, tall: 262 },
].map((frame, i) => ({ target: `.work:nth-of-type(${i + 1})`, art: reflection(i, () => sceneOf(i), frame) }));
const REACH = 16;
const LINGER = 160;
const SUBJECTS = '.skill-card, .work, .team-card, .event-card, .friend-card';
const BASE = { roll: 0, turn: -.07, side: 0, rise: 0, lift: 0, tall: 1, core: 1, key: 1, exposure: 1, flash: 0, figure: [-.38, 4.6], facing: Math.PI / 2, stride: 0, name: 0, dust: 1 };
const HERO = { ...BASE, eye: [-1.2, 1.9, 20], aim: [0, 4.55, 0], lens: 2.78, lift: .13, rise: .3, name: 1 };
const DARK = { ...HERO, eye: [-.7, 1.6, 18.4], core: .05, key: .05, exposure: 0 };
const ASIDE = { ...BASE, eye: [-2, 2.2, 20], aim: [0, 4.55, 0], lens: 1.72, side: -.57, lift: -.26, tall: .2, exposure: .78, dust: .22 };

const scenes = [
    { target: '#about', from: HERO, to: { ...HERO, eye: [-1, 2, 20.6] } },
    { target: '#skills', from: { ...ASIDE }, to: { ...ASIDE, eye: [0, 2.2, 20.1] } },
    { target: '#portfolio', from: { ...ASIDE, eye: [.4, 2.3, 20.1], tall: 0 }, to: { ...ASIDE, eye: [6.2, 2.7, 19.1], tall: 0 } },
    { target: '#team', from: { ...ASIDE, eye: [6.2, 2.7, 19.1] }, to: { ...ASIDE, eye: [5, 2.6, 19.5] } },
    { target: '#events', from: { ...ASIDE, eye: [4.4, 2.6, 19.6] }, to: { ...ASIDE, eye: [-2.4, 2.4, 20] } },
    { target: '#friends', from: { ...ASIDE, eye: [-2.8, 2.4, 20] }, to: { ...ASIDE, eye: [-4.6, 2.2, 19.6] } },
    {
        target: '#contact',
        from: { ...BASE, eye: [-1.5, 1.6, 26], aim: [0, 5, 0], lens: 1.8, lift: .42, exposure: .85 },
        to: { ...BASE, eye: [0, 1.3, 23], aim: [0, 5, 0], lens: 1.5, lift: .58 },
    },
];

const GEM = { height: 4.85, breadth: 9.45 };
const SHOTS = [0, 1, 3, 4, 5, 6];
const GALLERIES = [1, 3, 4, 5];
const STANDS = { 1: [3, 7.5, 19], 3: [5, .9, 19.5], 4: [-4, 2.4, 20], 5: [2, 10.5, 17] };
const HEART = [0, 4.85, 0];
const FLIGHTS = [
    [
        { at: [0, 0], eye: [-1, 2, 20], look: [0, 4.6, 0] },
        { at: [.35, 0], eye: [-1, 9, 23], look: [0, 24, 0] },
        { at: [.5, 0], eye: [0, 16, 25], look: [2, 32, 0] },
        { at: [.7, 0], eye: [3, 17, 25], look: [1, 14, 0] },
        { at: [1, 0], eye: STANDS[1], look: HEART },
    ],
    [
        { at: [0, 0], eye: STANDS[1], look: HEART },
        { at: [0, .5], eye: [1.2, 5.8, 10], look: HEART },
        { at: [0, .95], eye: [0, 4.9, .6], look: [0, 4.6, -14] },
        { at: [0, 1.4], eye: [-1, 4.2, -12], look: [-4, 4.4, -40] },
        { at: [.5, 0], eye: [-34, 5, -30], look: [-70, 8, -34], roll: .1 },
        { at: [1, -1.7], eye: [-34, 1.2, 40], look: [-10, 5, 0], roll: -.16 },
        { at: [1, -.7], eye: [-7, .45, 34], look: HEART },
        { at: [1, 0], eye: STANDS[3], look: HEART },
    ],
    [
        { at: [0, 0], eye: STANDS[3], look: HEART },
        { at: [.25, 0], eye: [20, 2.4, 1], look: HEART, roll: .12 },
        { at: [.5, 0], eye: [0, 4, -21], look: HEART },
        { at: [.75, 0], eye: [-20, 3.4, 1], look: HEART, roll: -.12 },
        { at: [1, 0], eye: STANDS[4], look: HEART },
    ],
    [
        { at: [0, 0], eye: STANDS[4], look: HEART },
        { at: [.28, 0], eye: [-3, 21, 16], look: [0, 2, 0], roll: .3 },
        { at: [.5, 0], eye: [0, 34, 5], look: [0, 0, 0], roll: 1.5 },
        { at: [.75, 0], eye: [2, 24, 13], look: [0, 3, 0], roll: .5 },
        { at: [1, 0], eye: STANDS[5], look: HEART },
    ],
    [
        { at: [0, 0], eye: STANDS[5], look: HEART },
        { at: [.28, 0], eye: [10, 4, 36], look: HEART },
        { at: [.5, 0], eye: [20, 2.4, 62], look: [2, 7, 0] },
        { at: [.75, 0], eye: [6, 1, 44], look: HEART },
        { at: [1, 0], eye: [0, 1.3, 23], look: HEART },
    ],
];
const STEP = 38;
const TAKEOFF = 4;
const LANDING = 1.3;
const PUSH = 1.6;
const CIRCLE = Math.PI * 2;
const HINT = '點鑽石 · 左右滑';
const WISH = ['生日', '快樂'];
const LAST_SECONDS = 10;
const ETCHED = .62;

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = value => value * value * (3 - 2 * value);
const lerp = (a, b, amount) => a + (b - a) * amount;

function mixView(a, b, amount) {
    return Object.fromEntries(Object.keys(BASE).concat('eye', 'aim', 'lens').map(key => [
        key,
        Array.isArray(a[key]) ? a[key].map((value, i) => lerp(value, b[key][i], amount)) : lerp(a[key], b[key], amount),
    ]));
}

const canvas = document.querySelector('.film-stage canvas');
const laptop = document.querySelector('.laptop-container');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const posterLayout = window.matchMedia('(min-width: 769px) and (min-height: 451px) and (min-aspect-ratio: 1001/1000)');
const upright = window.matchMedia('(max-aspect-ratio: 1/1)');
const handheld = window.matchMedia('(hover: none)');
const backdrop = document.querySelector('.film-stage');
const titles = [...document.querySelectorAll('.section-head')];
const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
const mouse = { x: -1, y: -1, inside: false };
const targets = [...document.querySelectorAll(SUBJECTS)];
const crowds = new Map();
const dials = new Map();

let stage = null;
let quality = 1;
let clock = 0;
let time = 0;
let lastFrame = 0;
let frameCost = 16;
let framesSinceChange = 0;
let current = null;
let glide = window.scrollY;
let framed = window.scrollY;
let passed = window.scrollY;
let speed = 0;
let rushing = false;
let rush = 0;
let run = 0;
let swing = 0;
let whirl = 0;
let spin = 0;
let resting = 0;
const passingBy = document.createElement('div');
passingBy.className = 'passing-by';
passingBy.ariaHidden = 'true';
document.body.append(passingBy);
let bounds = [];
let laptopTop = 0;
let sky = null;
let skyTime = 0;
let weather = null;
let easedAt = 0;
let arrivedAt = -Infinity;
let strike = 0;
let nextBolt = 0;
let spinStart = 0;
let settleStart = -Infinity;
let settleFrom = 0;
let spinSpeed = 0;
let colouredAt = 0;
let bolt = 0;
const flow = [Date.now() / 3600000 % 1000 * .6, Date.now() / 3600000 % 1000 * .18];
const report = document.querySelector('.weather');
const degrees = report.querySelector('strong');
const condition = report.querySelector('span');
const hourHand = report.querySelector('time');
const readings = document.querySelector('.readings');
const gauges = [...readings.querySelectorAll('[data-reading]')];
let pulse = 0;
let lettered = false;
let pulseGoal = 0;
let lit = 0;
let bright = 1;
let slot = 0;
let turn = 0;
let turning = false;
let engraved = null;
let redraw = null;
let engravedAt = 0;
let clean = 0;
let wanted = null;
let wantedFor = 0;
let busy = false;
let pointed = null;
let pointedAt = 0;
let marked = null;
const party = { on: getBirthdayState().isBirthday, turned: -Infinity, count: 0, place: 0 };
let chosen = null;

try {
    stage = createStage(canvas, party.on ? WISH : null);
} catch (error) {
    console.error(error);
}
if (stage) GALLERIES.forEach(addDial);
else document.documentElement.classList.add('film-still');

function pageTop(element) {
    return element.getBoundingClientRect().top + window.scrollY;
}

function measure() {
    bounds = scenes.map(({ target }) => {
        const element = document.querySelector(target);
        const top = pageTop(element);
        const dial = element.querySelector('.gem-dial');
        return { top, bottom: top + element.offsetHeight, gem: dial ? pageTop(dial) + dial.offsetHeight / 2 : 0 };
    });
    laptopTop = pageTop(laptop.parentElement);
}

function resizeStage() {
    if (!stage) return;
    const sharp = Math.max(1.5, Math.sqrt(1.5e6 / (window.innerWidth * window.innerHeight)));
    const ratio = Math.min(window.devicePixelRatio || 1, sharp) * quality;
    stage.resize(Math.round(window.innerWidth * ratio), Math.round(window.innerHeight * ratio));
}

function scrollView() {
    const height = window.innerHeight;
    const position = window.scrollY + height / 2;
    const margin = height * .3;
    for (let i = 0; i < scenes.length; i++) {
        const start = i ? bounds[i].top + margin : height / 2;
        const last = i === scenes.length - 1;
        const end = last ? document.documentElement.scrollHeight - height / 2 : Math.max(start + 1, bounds[i].bottom - margin);
        if (position <= end || last) return mixView(scenes[i].from, scenes[i].to, clamp((position - start) / Math.max(1, end - start)));
        const next = Math.max(end + 1, bounds[i + 1].top + margin);
        if (position < next) return mixView(scenes[i].to, scenes[i + 1].from, smooth((position - end) / (next - end)));
    }
}

function spinDay(known) {
    const time = performance.now();
    if (spinStart) {
        const behind = DAY * (1 - (time - spinStart) / SPIN % 1);
        spinSpeed = 1;
        if (!known && time - spinStart < PATIENCE) return behind;
        spinStart = 0;
        settleStart = time;
        settleFrom = behind > DAY / 2 ? behind - DAY : behind;
    }
    spinSpeed = 1 - clamp((time - settleStart) / SETTLE);
    return settleFrom * spinSpeed ** 3;
}

function write(element, text) {
    if (element.textContent !== text) element.textContent = text;
}

const roll = (from, to) => Math.floor(from + Math.random() * (to - from));

function showReadings(moment = Date.now()) {
    const loading = spinStart > 0;
    const { known, temperature, name, humidity, speed, pressure } = weatherNow();
    report.hidden = readings.hidden = !known && !loading;
    if (report.hidden) return;
    write(hourHand, new Date(moment + 8 * 3600000).toISOString().slice(11, 16));
    write(degrees, `${loading ? roll(10, 36) : temperature}°`);
    write(condition, loading ? '計算中' : name);
    const values = {
        humidity: `${loading ? roll(40, 99) : Math.round(humidity)}%`,
        wind: String(loading ? roll(10, 60) : Math.round(speed)),
        pressure: String(loading ? roll(1000, 1035) : Math.round(pressure)),
        sun: `${sunHeight(moment).toFixed(3)}°`,
    };
    gauges.forEach(dial => write(dial, values[dial.dataset.reading]));
    if (!loading) paint('--degree', `hsl(${Math.round(clamp(lerp(205, 18, (temperature - 8) / 27), 18, 205))} 92% 74%)`);
}

function weatherArrived() {
    spinDay(true);
    arrivedAt = performance.now();
    nextBolt = time + 1.2;
    showReadings();
    if (reducedMotion.matches && bounds.length) drawStill();
}

const age = document.querySelector('[data-age]');

function followBirthday() {
    const { isBirthday, days, hours, minutes, seconds } = getBirthdayState();
    const near = !isBirthday && !days && !hours && !minutes && seconds <= LAST_SECONDS;
    party.count = near ? seconds : 0;
    if (party.on === isBirthday) return;
    party.on = isBirthday;
    party.turned = time;
    write(age, String(ageNow()));
    stage?.spell(isBirthday ? WISH : null).then(() => { if (reducedMotion.matches) drawStill(); });
    begin(time, .5);
}

function partyArt() {
    if (!atTop()) return null;
    if (party.on) return numeral(String(ageNow()));
    return party.count ? numeral(String(party.count)) : null;
}

function celebrate(view) {
    const since = time - party.turned;
    const arrival = smooth(clamp((since - .1) / 1.1));
    const burst = Math.min(since / .06, 1) * Math.exp(-since * 2.2);
    view.letters = [...view.letters.slice(0, 3), view.letters[3] * arrival];
    view.flash += burst * 1.5;
    view.core += burst * 1.4;
    const place = bounds.findLastIndex(({ top }) => window.scrollY + window.innerHeight / 2 >= top);
    if (place !== party.place) cheer(time);
    party.place = place;
    ignite(view, time);
}

function followClock() {
    const now = Date.now();
    const observed = weatherNow();
    const behind = spinDay(observed.known);
    const due = !sky || Math.abs(now - skyTime) >= 250;
    if (!due && !behind && performance.now() - arrivedAt > 2500) return;
    weather = weather && !reducedMotion.matches ? easeWeather(weather, observed, (performance.now() - easedAt) / 1000) : observed;
    easedAt = performance.now();
    if (due) skyTime = now;
    sky = skyAt((party.on ? eveningOf(now) : now) - behind, weather, now);
    if (!due && performance.now() - colouredAt < 80) return;
    colouredAt = performance.now();
    colourText(sky);
    showReadings(spinStart ? now - behind : now);
}

function blow(elapsed) {
    const delta = elapsed * (1 + spinSpeed * 9);
    flow[0] -= (weather.wind[0] * .07 + Math.sign(weather.wind[0] || 1) * .05) * delta;
    flow[1] -= weather.wind[1] * .07 * delta;
    bolt *= Math.exp(-elapsed * 4);
    if (weather.storm < .5 || time < nextBolt) return;
    bolt = .7 + Math.random() * .3;
    strike = Math.random();
    nextBolt = time + 3.5 + Math.random() * 5;
}

function restOf(index) {
    const { innerHeight: height } = window;
    if (index === 0) return 0;
    if (GALLERIES.includes(index)) return bounds[index].gem - height * .35;
    return Math.min(bounds[index].top, document.documentElement.scrollHeight - height);
}

function legAt(scroll) {
    const rests = SHOTS.map(restOf);
    const leg = Math.min(Math.max(0, rests.findLastIndex(rest => rest <= scroll)), FLIGHTS.length - 1);
    const height = window.innerHeight;
    return { leg, length: (rests[leg + 1] - rests[leg]) / height, gone: (scroll - rests[leg]) / height };
}

function shotHere() {
    const { innerWidth: width, innerHeight: height } = window;
    const { leg, length, gone } = legAt(framed);
    const index = SHOTS[gone < length / 2 ? leg : leg + 1];
    const nearby = clamp(Math.min(gone, length - gone), 0, length / 2);
    const away = smooth(clamp((nearby - .1) / Math.min(.5, length / 2 - .1)));
    const first = index === 0;
    const poster = Math.min(width * .94, height * .5);
    const { top, gem } = bounds[index];
    if (first) return { index, first, away, gone, breadth: poster, middle: top + Math.max(74 + poster * .87, height * .49) - framed };
    if (!gem) return { index, first, away, gone, breadth: height * .3, middle: top + height * .2 - framed };
    return { index, first, away, gone, breadth: Math.min(width * .84, height * .44), middle: gem - framed };
}

function followSpin(delta) {
    if (Math.abs(speed) > PUSH) {
        spin = lerp(spin, clamp(speed, -8, 8) * .95, 1 - Math.exp(-delta * 6));
        resting = CIRCLE * Math.round((whirl + spin * .4) / CIRCLE);
    } else {
        spin += ((resting - whirl) * 10 - spin * 6.3) * delta;
    }
    whirl += spin * delta;
}

function followRush(delta) {
    const { innerHeight: height, scrollY } = window;
    const pace = (scrollY - passed) / height / Math.max(delta, .004);
    passed = scrollY;
    speed = lerp(speed, pace, 1 - Math.exp(-delta * 18));
    rushing = Math.abs(speed) > (rushing ? LANDING : TAKEOFF);
    rush = clamp(lerp(rush, rushing ? 1.02 : -.02, 1 - Math.exp(-delta * (rushing ? 7 : 3))));
    if (!handheld.matches || rush === 1 || !rush && !rushing) framed = scrollY;
    else if (!rushing) framed = lerp(framed, scrollY, 1 - Math.exp(-delta * 9));
    glide = rush === 1 ? scrollY : lerp(glide, framed, 1 - Math.exp(-delta * 7));
    run = (run + clamp(speed, -9, 9) * rush * delta * 2.4) % 13;
    swing += Math.abs(speed) * rush * delta * .16;
    followSpin(delta);
    const seen = !handheld.matches ? 0 : smooth(clamp((rush - .55) / .35));
    if (passingBy.style.opacity !== seen.toFixed(2)) passingBy.style.opacity = seen.toFixed(2);
    if (!seen) return;
    const place = scenes[Math.max(0, bounds.findLastIndex(({ top }) => scrollY + height / 2 >= top))];
    const name = document.querySelector(place.target).querySelector('.section-head h2')?.textContent.trim() ?? '吳鑽';
    if (passingBy.textContent !== name) passingBy.textContent = name;
}

function through(times, values, time) {
    const last = times.length - 1;
    const i = Math.min(Math.max(0, times.findLastIndex(each => each <= time)), last - 1);
    const slope = n => n === 0 || n === last ? 0 : (values[n + 1] - values[n - 1]) / (times[n + 1] - times[n - 1]);
    const span = times[i + 1] - times[i];
    const u = clamp((time - times[i]) / span);
    const eased = smooth(u);
    return lerp(values[i], values[i + 1], eased) + span * u * (1 - u) * ((1 - u) * slope(i) - u * slope(i + 1));
}

function flightAt(scroll) {
    const { leg, length, gone } = legAt(scroll);
    const keys = FLIGHTS[leg];
    const times = [];
    keys.forEach(({ at: [part, shift] }) => times.push(Math.max(length * part + shift, (times.at(-1) ?? -.01) + .01)));
    const along = pick => through(times, keys.map(pick), gone);
    return {
        eye: [0, 1, 2].map(axis => along(({ eye }) => eye[axis])),
        look: [0, 1, 2].map(axis => along(({ look }) => look[axis])),
        roll: along(({ roll = 0 }) => roll),
    };
}

function headingOf(eye, look) {
    const way = look.map((value, axis) => value - eye[axis]);
    const size = Math.hypot(...way);
    return way.map(value => value / size);
}

function frameUpright(view) {
    const height = window.innerHeight;
    const shot = shotHere();
    const { away } = shot;
    const stand = STANDS[shot.index] ?? view.eye;
    const [x, y, z] = stand;
    const flight = reducedMotion.matches || !handheld.matches ? { eye: stand, look: [x + 19, y + .4, z - 6], roll: 0 } : flightAt(glide);
    const eye = stand.map((value, axis) => lerp(value, flight.eye[axis], away));
    const facing = headingOf(flight.eye, flight.look);
    const front = headingOf(stand, view.aim).map((value, axis) => lerp(value, facing[axis], away));
    const distance = Math.hypot(x, GEM.height - y, z);
    const lens = 2 * shot.breadth / height * distance / GEM.breadth;
    const tilt = Math.atan2(GEM.height - y, Math.hypot(x, z)) - Math.atan2(view.aim[1] - y, Math.hypot(view.aim[0] - x, view.aim[2] - z));
    const pixels = lens * height / 2 / (distance + 2.2);
    const size = shot.breadth * .53 / pixels;
    const toGem = headingOf(flight.eye, HEART).reduce((sum, value, axis) => sum + value * facing[axis], 0);
    const inside = smooth(clamp((13 - Math.hypot(...eye.map((value, axis) => value - HEART[axis]))) / 8));
    const boost = lerp(lerp(2.4, 1.35, smooth(clamp((toGem - .6) / .3))), .8, inside);
    const shown = shot.first ? 1 - smooth(clamp((shot.gone - .25) / .3)) : 0;
    backdrop.style.setProperty('--hush', (Math.max(away, handheld.matches ? smooth(rush) : 0) * Math.max(inside * .72, Math.min(.66, .16 + sky.day * .48 + sky.rain * .5))).toFixed(3));
    return {
        eye,
        roll: flight.roll * away,
        letters: [size * .51, size, GEM.height + size * (party.on ? 1.24 : 1.04), shown],
        party: party.on ? lerp(.65, 1, shown) : 0,
        exposure: view.exposure * lerp(1, lerp(boost, 1, sky.day), away),
        aim: eye.map((value, axis) => value + front[axis] * 20),
        lens: lerp(lens, 1.35, away),
        shift: [0, lerp(1 - 2 * shot.middle / height - lens * Math.tan(tilt), 0, away)],
    };
}

function soar(frame) {
    const lifted = smooth(rush);
    const [across, size, height, seen] = frame.letters;
    const letters = [across, size, height, seen * (1 - lifted)];
    if (!handheld.matches) return { ...frame, letters, streak: 0, run: 0, turn: frame.turn + whirl };
    if (!rush) return { ...frame, streak: 0, run };
    const sway = Math.sin(swing) * .9;
    const above = [Math.sin(sway) * 38, 27, Math.cos(sway) * 38];
    const below = headingOf(above, [0, 6, 0]);
    const eye = frame.eye.map((value, axis) => lerp(value, above[axis], lifted));
    const front = headingOf(frame.eye, frame.aim).map((value, axis) => lerp(value, below[axis], lifted));
    return {
        ...frame,
        eye,
        aim: eye.map((value, axis) => value + front[axis] * 20),
        streak: lifted,
        run,
        roll: frame.roll * (1 - lifted),
        letters,
        exposure: lerp(frame.exposure, 1.05 - sky.day * .25, lifted),
        lens: lerp(frame.lens, 1.05, lifted),
        shift: [lerp(frame.shift[0], 0, lifted), lerp(frame.shift[1], -.52, lifted)],
    };
}

function frameFor(view) {
    followClock();
    const aspect = window.innerWidth / window.innerHeight;
    const wide = smooth(clamp((aspect - .8) / .45));
    const reach = 7.98 * aspect;
    const size = party.on ? clamp(reach - 5.6, 4.2, 10) : clamp(reach - 5.3, 3.6, 6);
    const inner = party.on ? 4.5 : 4.2;
    return soar({
        ...view,
        sky,
        second: reducedMotion.matches ? 45.99 : Date.now() / 1000 % 60,
        flow,
        bolt,
        strike,
        letters: [Math.min(reach - (party.on ? 1 : .7) - size / 2, inner + size / 2), size, 5.95 + clamp((1.25 - aspect) / .25) * 1.1, posterLayout.matches ? view.name : 0],
        party: party.on ? lerp(1, .38, clamp(view.side / ASIDE.side)) : 0,
        exposure: view.exposure * lerp(view.tall, 1, wide) * (1 - sky.day * .5 * clamp(view.side / ASIDE.side)),
        lens: view.lens * lerp(clamp(aspect * 1.12, .46, .57), 1, wide) * (posterLayout.matches ? 1 - .3 * clamp((1.5 - aspect) / .4) * clamp(view.side / ASIDE.side) : 1),
        shift: [lerp(view.rise * .17, view.side * aspect, wide), lerp(Math.max(view.lift, 0), view.lift, wide) + view.rise * (1 - wide) + (posterLayout.matches ? 0 : view.name * window.scrollY / window.innerHeight * 2)],
        ...(upright.matches ? frameUpright(view) : {}),
    });
}

function followScroll() {
    const height = window.innerHeight;
    const middle = window.scrollY + height / 2;
    document.documentElement.classList.toggle('is-reading', middle > bounds[1].top && middle < bounds.at(-1).top);
    if (reducedMotion.matches) return;
    laptop.style.setProperty('--lid', smooth(clamp((window.scrollY - laptopTop + height * .85) / (height * .6))).toFixed(3));
}

function tuneQuality(delta) {
    frameCost = lerp(frameCost, delta * 1000, .06);
    framesSinceChange += 1;
    if (framesSinceChange < (frameCost > 45 ? 6 : 50) || frameCost < 24 || quality <= .4) return;
    quality = Math.max(.4, quality * (frameCost > 45 ? .6 : .8));
    framesSinceChange = 0;
    frameCost = 16;
    resizeStage();
}

function revealStage() {
    canvas.classList.add('is-ready');
    document.documentElement.classList.toggle('is-lit', lettered);
}

const atTop = () => window.scrollY < window.innerHeight * .4;

function itemUnderMouse() {
    if (!mouse.inside || atTop() || document.elementFromPoint(mouse.x, mouse.y)?.closest('.navbar')) return null;
    let nearest = null;
    let least = REACH;
    for (const item of targets) {
        const { left, right, top, bottom } = item.getBoundingClientRect();
        const gap = Math.max(left - mouse.x, mouse.x - right, top - mouse.y, mouse.y - bottom, 0);
        if (gap < least) {
            nearest = item;
            least = gap;
        }
    }
    return nearest;
}

function choose(index, place) {
    const { items, label } = dials.get(index);
    const size = items.length + 1;
    const at = (place % size + size) % size;
    const item = items[at - 1] ?? null;
    if (chosen && chosen.index !== index) dials.get(chosen.index).label.replaceChildren(HINT);
    chosen = item ? { index, at, item } : null;
    label.replaceChildren(...(item ? [...item.querySelectorAll('h3, p, span')].map(({ textContent }) => {
        const line = document.createElement('span');
        line.textContent = textContent.trim();
        return line;
    }) : [HINT]));
    if (reducedMotion.matches) drawStill();
}

function addDial(index) {
    const section = document.querySelector(scenes[index].target);
    const items = [...section.querySelectorAll(SUBJECTS)];
    const dial = document.createElement('button');
    const label = document.createElement('span');
    let grip = null;
    let slid = false;
    dial.type = 'button';
    dial.className = 'gem-dial';
    label.className = 'gem-label';
    label.textContent = HINT;
    dial.append(label);
    items[0].parentElement.before(dial);
    dials.set(index, { items, label });
    const placeNow = () => chosen?.index === index ? chosen.at : 0;
    dial.addEventListener('pointerdown', event => {
        grip = { x: event.clientX, from: placeNow() };
        slid = false;
        dial.setPointerCapture(event.pointerId);
    });
    dial.addEventListener('pointermove', event => {
        if (!grip) return;
        const steps = Math.round((grip.x - event.clientX) / STEP);
        slid ||= steps !== 0;
        if (slid && grip.from + steps !== placeNow()) choose(index, grip.from + steps);
    });
    dial.addEventListener('lostpointercapture', () => { grip = null; });
    dial.addEventListener('click', () => {
        if (!slid) choose(index, placeNow() + 1);
        slid = false;
    });
}

function itemInGem() {
    if (!chosen) return null;
    if (upright.matches && shotHere().index === chosen.index) return chosen.item;
    choose(chosen.index, 0);
    return null;
}

function followMouse() {
    const item = itemInGem() ?? itemUnderMouse();
    const now = performance.now();
    if (item) pointedAt = now;
    if (item || now - pointedAt > LINGER || atTop()) pointed = item;
}

function crowdHere() {
    const place = window.scrollY + window.innerHeight / 2;
    const section = scenes[upright.matches ? shotHere().index : Math.max(1, scenes.findLastIndex((_, i) => place >= bounds[i].top))].target;
    if (!crowds.has(section)) {
        const items = [...document.querySelector(section).querySelectorAll(SUBJECTS)];
        crowds.set(section, items.length ? together(section, items.map(artFor)) : null);
    }
    return crowds.get(section);
}

function findTitleOverGem() {
    const corners = stage.silhouette();
    if (!corners.length || atTop() || upright.matches) return null;
    const across = corners.map(([x]) => (window.innerWidth + x * window.innerHeight) / 2);
    const down = corners.map(([, y]) => (1 - y) * window.innerHeight / 2);
    const shoulder = Math.min(...down) * .8 + Math.max(...down) * .2;
    return titles.find(title => {
        const { left, right, top, bottom } = title.getBoundingClientRect();
        return right > Math.min(...across) && left < Math.max(...across) && bottom > shoulder && top < Math.max(...down);
    });
}

function brightnessHere() {
    const title = findTitleOverGem();
    titles.forEach(each => each.classList.toggle('is-behind', Boolean(pointed) && each === title));
    const near = 1 - Math.max(upright.matches ? shotHere().away : 0, handheld.matches ? rush : 0) * .8;
    if (pointed) return .95 * near;
    return title ? .1 : .85 * near;
}

function artFor(item) {
    return item.matches('.work') ? WORKS.find(({ target }) => item.matches(target)).art : artOf(item);
}

function artHere() {
    return pointed ? artFor(pointed) : partyArt() ?? crowdHere();
}

function mark(subject) {
    if (subject === marked) return;
    marked?.classList.remove('is-mirrored');
    marked = subject;
    marked?.classList.add('is-mirrored');
}

function keepLive() {
    const now = performance.now();
    if (!redraw || busy || now - engravedAt < (reducedMotion.matches ? 900 : 30)) return;
    engravedAt = now;
    stage.engrave(turning ? 1 - slot : slot, redraw);
}

async function engrave(art) {
    busy = true;
    try {
        const draw = await art.draw();
        stage.engrave(1 - slot, draw);
        redraw = art.live ? draw : null;
        engravedAt = performance.now();
        turning = true;
    } catch (error) {
        console.error(error);
    }
    engraved = art;
    busy = false;
}

function finishTurn() {
    slot = 1 - slot;
    turn = 0;
    turning = false;
}

function showPlace(delta) {
    followMouse();
    const started = clock > OPENING - .6;
    const art = artHere();
    mark(pointed);
    wantedFor = art?.key === wanted?.key ? wantedFor + delta : 0;
    wanted = art;
    if (started && !rushing && wanted && !busy && !turning && wanted.key !== engraved?.key && (pointed || wantedFor > .08)) engrave(wanted);
    const celebrating = Boolean(partyArt());
    const hurried = !wanted || wanted.key === engraved?.key ? 1 : 3;
    if (turning) turn += delta * hurried / (pointed || party.count ? SNAP : QUICK);
    if (turn >= 1) finishTurn();
    if (art && lit > .01) keepLive();
    lit = lerp(lit, engraved && art && (!atTop() || celebrating && engraved.key.startsWith('numeral')) && (posterLayout.matches || upright.matches) ? celebrating ? ETCHED : 1 : 0, 1 - Math.exp(-delta * 2.2));
    bright = lerp(bright, brightnessHere(), 1 - Math.exp(-delta * 7));
    clean = lerp(clean, engraved?.live ? 1 : 0, 1 - Math.exp(-delta * 7));
    return [slot, clamp(turn), lit, bright];
}

async function showStillPlace() {
    followMouse();
    const art = artHere();
    mark(pointed);
    if (busy || !art || art.key === engraved?.key) return;
    await engrave(art);
    if (turning) finishTurn();
    drawStill();
}

function drawStill() {
    framed = window.scrollY;
    laptop.style.removeProperty('--lid');
    followScroll();
    if (!stage) return;
    resizeStage();
    followBirthday();
    if (artHere()) keepLive();
    stage.render({ ...frameFor(scrollView()), party: 0, clean: engraved?.live ? 1 : 0, show: [slot, 0, engraved && artHere() && (!atTop() || partyArt()) && (posterLayout.matches || upright.matches) ? partyArt() ? ETCHED : 1 : 0, brightnessHere()] }, 16);
    showStillPlace();
    revealStage();
}

function tick(now) {
    if (reducedMotion.matches) return;
    requestAnimationFrame(tick);
    const elapsed = Math.max(0, now - lastFrame) / 1000;
    const delta = Math.min(elapsed, .1);
    lastFrame = now;
    time += delta;
    clock += Math.min(elapsed, 1);
    followRush(delta);
    followScroll();
    followBirthday();
    if (!stage || stage.isLost()) return;

    const target = scrollView();
    current = current ? mixView(current, target, 1 - Math.exp(-delta * 3.2)) : target;
    pointer.easedX = lerp(pointer.easedX, pointer.x, 1 - Math.exp(-delta * 1.8));
    pointer.easedY = lerp(pointer.easedY, pointer.y, 1 - Math.exp(-delta * 1.8));
    const view = frameFor(clock < OPENING ? mixView(DARK, current, 1 - (1 - clock / OPENING) ** 3) : current);
    pulse = lerp(pulse, pulseGoal, 1 - Math.exp(-delta * 4));
    view.core += pulse * .75;
    view.eye = [view.eye[0] + pointer.easedX * .35, view.eye[1] - pointer.easedY * .15, view.eye[2]];
    view.show = showPlace(delta);
    view.clean = clean;
    celebrate(view);
    blow(delta);
    stage.render(view, time);
    revealStage();
    tuneQuality(Math.min(elapsed, .5));
}

function start() {
    if (stage) WORKS.forEach(({ art }) => art.draw().catch(() => {}));
    measure();
    resizeStage();
    glide = framed = passed = window.scrollY;
    if (reducedMotion.matches) {
        drawStill();
        return;
    }
    if (party.on) begin(time, OPENING - .8);
    if (window.scrollY > 40) clock = OPENING;
    else if (!weatherNow().known) spinStart = performance.now();
    lastFrame = performance.now();
    requestAnimationFrame(tick);
}

window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / window.innerWidth * 2 - 1;
    pointer.y = event.clientY / window.innerHeight * 2 - 1;
    Object.assign(mouse, { x: event.clientX, y: event.clientY, inside: true });
    if (reducedMotion.matches && itemUnderMouse() !== pointed) drawStill();
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { mouse.inside = false; });
document.querySelectorAll('main .section a').forEach(link => {
    link.addEventListener('pointerenter', () => { pulseGoal = 1; });
    link.addEventListener('pointerleave', () => { pulseGoal = 0; });
});
window.addEventListener('scroll', () => { if (reducedMotion.matches) drawStill(); }, { passive: true });
setInterval(() => { if (reducedMotion.matches) drawStill(); }, 60000);
setInterval(() => {
    if (!reducedMotion.matches || document.hidden) return;
    followBirthday();
    if (party.count || redraw && artHere()) drawStill();
}, 1000);
reducedMotion.addEventListener('change', start);
new ResizeObserver(() => {
    measure();
    resizeStage();
    if (reducedMotion.matches) drawStill();
}).observe(document.body);
window.addEventListener('resize', () => {
    measure();
    resizeStage();
});

document.documentElement.classList.remove('is-opening');
document.documentElement.classList.toggle('is-lit', Boolean(stage));
stage?.lettering.then(drawn => { lettered = drawn; });
setTimeout(() => { if (!canvas.classList.contains('is-ready')) document.documentElement.classList.remove('is-lit'); }, 1500);
watchWeather(weatherArrived);
Promise.all([stage?.ready, stage?.lettering]).then(start);

write(age, String(ageNow()));

const RUSH = 2.5;
let lastScroll = window.scrollY;
let lastScrollTime = performance.now();
let calm = 0;

window.addEventListener('scroll', () => {
    const now = performance.now();
    const speed = Math.abs(window.scrollY - lastScroll) / Math.max(now - lastScrollTime, 8);
    lastScroll = window.scrollY;
    lastScrollTime = now;
    if (speed < RUSH) return;
    document.documentElement.classList.add('is-rushing');
    clearTimeout(calm);
    calm = setTimeout(() => document.documentElement.classList.remove('is-rushing'), 250);
}, { passive: true });

function loadAhead() {
    document.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
}

if (document.readyState === 'complete') loadAhead();
else window.addEventListener('load', loadAhead, { once: true });
