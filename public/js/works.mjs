import { available, render, whenReady } from './works-gl.mjs';

const TAU = Math.PI * 2;
const SIGNAL = '236,231,222';
const LINKS = '150,170,200';
const ENTRANCE = .9;
const CITY = '232,146,104';

const detail = most => Math.min(window.devicePixelRatio > 1 ? window.devicePixelRatio : 1.5, most);
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = value => value * value * (3 - 2 * value);
const mix = (a, b, amount) => a + (b - a) * amount;
const scatter = index => (Math.sin(index * 127.1 + 11.7) * 43758.5453) % 1 * .5 + .5;

const glows = new Map();

function sprite(colour) {
    if (glows.has(colour)) return glows.get(colour);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext('2d');
    const light = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    light.addColorStop(0, `rgba(${colour},1)`);
    light.addColorStop(.16, `rgba(${colour},.5)`);
    light.addColorStop(.45, `rgba(${colour},.1)`);
    light.addColorStop(1, `rgba(${colour},0)`);
    pen.fillStyle = light;
    pen.fillRect(0, 0, 64, 64);
    glows.set(colour, canvas);
    return canvas;
}

function glow(pen, [x, y], size, alpha, colour) {
    pen.globalAlpha = clamp(alpha);
    pen.drawImage(sprite(colour), x - size, y - size, size * 2, size * 2);
}

function trace(pen, points, alpha, width = 1) {
    pen.globalAlpha = clamp(alpha);
    pen.lineWidth = width;
    pen.beginPath();
    points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
    pen.stroke();
}

const CITIES = [
    [25.0, 121.6], [35.7, 139.8], [37.6, 127.0], [22.3, 114.2], [1.3, 103.8], [34.7, 135.5], [13.8, 100.5], [19.1, 72.9],
    [-33.9, 151.2], [51.5, -0.1], [50.1, 8.7], [48.9, 2.4], [52.4, 4.9], [34.0, -118.2], [37.3, -121.9], [41.9, -87.6],
    [32.8, -96.8], [25.8, -80.2], [43.7, -79.4], [47.6, -122.3], [25.2, 55.3], [41.0, 29.0], [55.8, 37.6], [59.3, 18.1],
    [40.4, -3.7], [45.5, 9.2], [52.2, 21.0], [-26.2, 28.0], [30.1, 31.2], [-23.6, -46.6], [-33.4, -70.7], [-34.6, -58.4],
    [19.4, -99.1], [-6.2, 106.8], [14.6, 121.0], [-36.9, 174.8], [-17.5, -149.6], [5.3, -4.0], [21.3, -157.9], [5.8, -55.2],
    [56.0, 92.9], [-20.2, 57.5], [-31.9, 115.8], [0.3, 32.6], [-2.2, -79.9], [13.5, 144.8], [-8.8, 13.2], [61.2, -149.9],
    [-3.8, -38.6], [-18.1, 178.4], [42.9, 74.6], [-16.5, -68.2], [27.5, 89.6], [64.1, -21.9], [14.7, -17.5], [40.4, 49.9],
    [11.6, 43.1], [18.4, -66.1], [4.2, 73.5], [4.1, 9.7], [14.1, -87.2], [30.9, 75.9], [-22.3, 166.4], [47.9, 106.9],
].map(([latitude, longitude]) => {
    const up = latitude * Math.PI / 180, around = longitude * Math.PI / 180;
    return [Math.cos(up) * Math.sin(around), Math.sin(up), Math.cos(up) * Math.cos(around)];
});

function route(from, to) {
    const angle = Math.acos(clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1));
    const height = Math.min(.24, angle * .13);
    return Array.from({ length: 33 }, (_, i) => {
        const t = i / 32;
        const a = Math.sin((1 - t) * angle) / Math.sin(angle), b = Math.sin(t * angle) / Math.sin(angle);
        return from.map((value, axis) => (value * a + to[axis] * b) * (1 + Math.sin(t * Math.PI) * height));
    });
}

const ROUTES = CITIES.slice(1).map(city => route(CITIES[0], city));

function along(path, amount) {
    const place = clamp(amount) * (path.length - 1);
    const index = Math.min(path.length - 2, Math.floor(place));
    return path[index].map((value, axis) => mix(value, path[index + 1][axis], place - index));
}

function globe(pen, width, height, time, enter) {
    const radius = Math.min(height * .4, width * .42);
    const turn = time * .07 - 2.75 - (1 - enter) * 1.2;
    const cr = Math.cos(turn), sr = Math.sin(turn), ct = Math.cos(.34), st = Math.sin(.34);
    render('globe', pen, width, height, detail(2), { uTime: time, uEnter: enter, uTurn: [cr, sr, ct, st], uRadius: radius * 2 / height });
    const view = ([x, y, z]) => {
        const across = x * cr + z * sr, deep = z * cr - x * sr;
        const up = y * ct - deep * st, near = y * st + deep * ct;
        return [width / 2 + across * radius, height / 2 - up * radius, near > 0 || Math.hypot(across, up) > 1.004, near];
    };
    const reveal = smooth(clamp(enter * 2 - 1));
    const strand = points => {
        pen.beginPath();
        points.forEach(([x, y, seen], i) => (i && seen && points[i - 1][2] ? pen.lineTo(x, y) : pen.moveTo(x, y)));
        pen.stroke();
    };
    pen.lineCap = 'round';
    pen.lineWidth = 1;
    pen.strokeStyle = `rgb(${LINKS})`;
    pen.globalAlpha = .2 * reveal;
    ROUTES.forEach((path, i) => { if (i % 2) strand(path.map(view)); });

    for (let i = 0; i < 13; i++) {
        const cycle = time * .3 + i * .618;
        const goal = Math.floor(scatter(i + Math.floor(cycle) * 17) * ROUTES.length) % ROUTES.length;
        const age = cycle % 1;
        const back = age > .5;
        const leg = back ? age * 2 - 1 : age * 2;
        const head = back ? 1 - leg : leg;
        const colour = back ? CITY : SIGNAL;
        pen.strokeStyle = `rgb(${colour})`;
        const trail = Array.from({ length: 15 }, (_, step) => view(along(ROUTES[goal], head + (back ? 1 : -1) * (1 - step / 14) * .32)));
        for (let step = 1; step < trail.length; step++) {
            if (!trail[step][2] || !trail[step - 1][2]) continue;
            trace(pen, [trail[step - 1], trail[step]], (step / 14) ** 1.6 * reveal, .8 + 2.2 * step / 14);
        }
        if (trail[14][2]) glow(pen, trail[14], 7, reveal, colour);
        const city = view(CITIES[goal + 1]);
        if (back && leg < .5 && city[2]) {
            pen.globalAlpha = (1 - leg * 2) * .85 * reveal;
            pen.lineWidth = 1.8;
            pen.strokeStyle = `rgb(${SIGNAL})`;
            pen.beginPath();
            pen.arc(city[0], city[1], 4 + leg * 52, 0, TAU);
            pen.stroke();
        }
    }

    pen.globalCompositeOperation = 'source-over';
    const size = clamp(radius / 250, .62, 1.1);
    CITIES.forEach((city, i) => {
        const [x, y, , near] = view(city);
        if (near < .04) return;
        const beat = (time / 1.9 + i * .29) % 1;
        const weight = i ? 1 : 1.7;
        pen.strokeStyle = `rgb(${CITY})`;
        pen.lineWidth = 1.2;
        pen.globalAlpha = .6 * (1 - beat) * reveal;
        pen.beginPath();
        pen.arc(x, y, (3 + beat * 11) * size * weight, 0, TAU);
        pen.stroke();
        pen.globalAlpha = reveal * smooth(clamp(near * 5));
        [[3.3, `rgb(${CITY})`], [1.2, '#fff']].forEach(([reach, fill]) => {
            pen.fillStyle = fill;
            pen.beginPath();
            pen.arc(x, y, reach * size * weight, 0, TAU);
            pen.fill();
        });
    });
}

function player(pen, width, height, time, enter) {
    render('sound', pen, width, height, detail(1.6), { uTime: time, uEnter: enter });
}

function monitor(pen, width, height, time, enter) {
    render('window', pen, width, height, detail(2), { uTime: time, uEnter: enter });
}

function phone(pen, width, height, time, enter) {
    const cycle = time / 7 % 1;
    const lift = 1 - smooth(clamp(cycle / .2)) + smooth(clamp((cycle - .84) / .16));
    const read = cycle < .8 ? clamp((cycle - .18) / .05) : 0;
    const done = smooth(clamp((cycle - .23) / .015)) * (1 - smooth(clamp((cycle - .95) / .03)));
    render('field', pen, width, height, detail(1.6), { uTime: time, uEnter: enter, uTap: [lift, read, done] });
}

const painters = { globe, sound: player, window: monitor, field: phone };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const active = new Set();
let looping = false;
let lastFrame = 0;

const works = [...document.querySelectorAll('.work-scene')].map((canvas, i) => ({
    canvas,
    pen: canvas.getContext('2d'),
    paint: painters[canvas.dataset.scene],
    time: 5 + i * 3,
    age: 0,
    twin: document.createElement('canvas'),
    twinAt: -Infinity,
}));

function fit({ canvas }) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
}

function draw(work) {
    const { canvas, pen, time, age } = work;
    if (canvas.clientWidth) paintOn(pen, work, time, reducedMotion.matches ? 1 : 1 - (1 - clamp(age / ENTRANCE)) ** 3);
}

export function sceneOf(index) {
    const work = works[index];
    const { canvas, twin } = work;
    if (!canvas.clientWidth) return null;
    if (active.has(work) && (reducedMotion.matches || work.age >= ENTRANCE)) return canvas;
    if (performance.now() - work.twinAt < 1000) return twin;
    work.twinAt = performance.now();
    twin.width = canvas.width;
    twin.height = canvas.height;
    paintOn(twin.getContext('2d'), work, work.time, 1);
    return twin;
}

function paintOn(pen, { canvas, paint }, time, enter) {
    pen.setTransform(canvas.width / canvas.clientWidth, 0, 0, canvas.height / canvas.clientHeight, 0, 0);
    pen.globalCompositeOperation = 'source-over';
    pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    pen.globalCompositeOperation = 'lighter';
    paint(pen, canvas.clientWidth, canvas.clientHeight, time, enter);
}

function loop(now) {
    looping = active.size > 0 && !reducedMotion.matches;
    if (!looping) return;
    requestAnimationFrame(loop);
    const delta = clamp((now - lastFrame) / 1000, 0, .05);
    lastFrame = now;
    active.forEach(work => {
        work.time += delta;
        work.age += delta;
        draw(work);
    });
}

function wake() {
    if (looping || !active.size || reducedMotion.matches) return;
    looping = true;
    lastFrame = performance.now();
    requestAnimationFrame(loop);
}

const watcher = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
        const work = works.find(({ canvas }) => canvas === target);
        if (!isIntersecting) return active.delete(work);
        if (document.documentElement.classList.contains('is-rushing')) work.age = ENTRANCE;
        active.add(work);
    });
    wake();
}, { rootMargin: '-8% 0px' });

const sizes = new ResizeObserver(entries => entries.forEach(({ target }) => {
    const work = works.find(({ canvas }) => canvas === target);
    fit(work);
    draw(work);
}));

whenReady(() => works.forEach(work => {
    work.twinAt = -Infinity;
    draw(work);
}));
works.forEach(({ canvas }) => {
    canvas.hidden = !available;
    watcher.observe(canvas);
    sizes.observe(canvas);
});
window.setInterval(() => {
    if (!reducedMotion.matches || document.hidden) return;
    active.forEach(work => { if (work.paint === monitor) draw(work); });
}, 1000);
reducedMotion.addEventListener('change', () => {
    works.forEach(draw);
    wake();
});
