const HOUR = 3600000;
const DAY = 24 * HOUR;
const LATITUDE = 24.99 * Math.PI / 180;
const LONGITUDE = 121.3;
const TAIWAN = 8 * HOUR;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const LUNATION = 29.530588853;

const LOOKS = [
    { at: 0, ink: '#ece7de', tone: '#7ceee2', zenith: '#0a0e1c', middle: '#171e36', low: '#1a2138', horizon: '#171a2a', cloud: '#2a3350', shadow: '#111628', tintA: [.1, .3, .62], tintB: [.05, .13, .4], glow: [0, 0, 0], sun: [0, 0, 0], ambient: [1, 1, 1], cover: .3, stars: 1, day: 0, shade: [5, 6, 12] },
    { at: 3, ink: '#dcecf4', tone: '#6fd8ff', zenith: '#050a1a', middle: '#0c1c38', low: '#0f2a44', horizon: '#10283a', cloud: '#1c3a50', shadow: '#0a1626', tintA: [.05, .42, .5], tintB: [.04, .2, .42], glow: [0, 0, 0], sun: [0, 0, 0], ambient: [.95, 1.05, 1.1], cover: .26, stars: 1, day: 0, shade: [4, 8, 14] },
    { at: 4.7, ink: '#ece6fa', tone: '#b9a8ff', zenith: '#0e1636', middle: '#26315f', low: '#514a78', horizon: '#6a4e70', cloud: '#5a4a74', shadow: '#1e2248', tintA: [.36, .26, .46], tintB: [.1, .16, .4], glow: [.12, .05, .06], sun: [0, 0, 0], ambient: [1.2, 1.2, 1.5], cover: .42, stars: .75, day: .05, shade: [8, 9, 22] },
    { at: 5.5, ink: '#fff0e6', tone: '#ffb8a4', zenith: '#22356c', middle: '#6b5a90', low: '#d9837e', horizon: '#f09a70', cloud: '#f0908a', shadow: '#4c4478', tintA: [.5, .2, .14], tintB: [.2, .12, .24], glow: [.9, .32, .14], sun: [.1, .04, .03], ambient: [2, 1.7, 2], cover: .5, stars: .22, day: .25, shade: [18, 14, 34] },
    { at: 6.3, ink: '#fff4e2', tone: '#ffcf96', zenith: '#3c62a4', middle: '#a08cae', low: '#f0a988', horizon: '#ffc48c', cloud: '#ffd0a8', shadow: '#8a6c92', tintA: [.2, .1, .05], tintB: [.1, .06, .08], glow: [1.5, .72, .28], sun: [1.3, .62, .3], ambient: [2.6, 2.3, 2.5], cover: .5, stars: 0, day: .55, shade: [24, 24, 46] },
    { at: 8, ink: '#f6fbff', tone: '#bff0ff', zenith: '#3673ba', middle: '#62a6d2', low: '#a6d4d8', horizon: '#eee6c8', cloud: '#eee2d4', shadow: '#94b4c8', tintA: [0, 0, 0], tintB: [0, 0, 0], glow: [1.1, .8, .5], sun: [2.1, 1.6, 1.1], ambient: [3, 3.2, 3.6], cover: .46, stars: 0, day: .88, shade: [12, 32, 58] },
    { at: 12, ink: '#ffffff', tone: '#fff1a8', zenith: '#1a5fb4', middle: '#3b86cc', low: '#7db8e0', horizon: '#b4d8ea', cloud: '#dce7f1', shadow: '#8db4d6', tintA: [0, 0, 0], tintB: [0, 0, 0], glow: [.8, .85, .8], sun: [2.7, 2.6, 2.3], ambient: [3.4, 3.9, 4.6], cover: .5, stars: 0, day: 1, shade: [8, 34, 66] },
    { at: 15, ink: '#fffaec', tone: '#ffe59a', zenith: '#2b69ac', middle: '#5a94c4', low: '#a9bfbc', horizon: '#e9cf9c', cloud: '#eedcb8', shadow: '#90a4b4', tintA: [0, 0, 0], tintB: [0, 0, 0], glow: [1.1, .85, .5], sun: [2.5, 2, 1.3], ambient: [3.2, 3.3, 3.5], cover: .44, stars: 0, day: .92, shade: [14, 32, 52] },
    { at: 16.8, ink: '#fff2d6', tone: '#ffd27a', zenith: '#3d629a', middle: '#9a8c94', low: '#eeb070', horizon: '#ffc468', cloud: '#ffd48c', shadow: '#94727a', tintA: [.16, .07, .01], tintB: [.1, .05, .03], glow: [1.7, .85, .25], sun: [2.1, 1.1, .4], ambient: [2.9, 2.4, 2.1], cover: .5, stars: 0, day: .68, shade: [34, 24, 34] },
    { at: 17.8, ink: '#ffe8d2', tone: '#ffb870', zenith: '#2c3a78', middle: '#a04c70', low: '#f06a48', horizon: '#ff8a40', cloud: '#ff7e58', shadow: '#5c3464', tintA: [.6, .16, .05], tintB: [.3, .08, .14], glow: [1.8, .55, .14], sun: [1.1, .36, .12], ambient: [2.3, 1.6, 1.7], cover: .56, stars: .06, day: .4, shade: [32, 13, 30] },
    { at: 18.6, ink: '#fbe4f0', tone: '#ff9ec4', zenith: '#181f50', middle: '#54336f', low: '#a84a6e', horizon: '#c8606a', cloud: '#b04c74', shadow: '#2e2252', tintA: [.4, .14, .3], tintB: [.18, .08, .34], glow: [.5, .14, .12], sun: [0, 0, 0], ambient: [1.6, 1.3, 1.6], cover: .48, stars: .4, day: .14, shade: [18, 9, 30] },
    { at: 19.8, ink: '#ebe4fb', tone: '#c3a6ff', zenith: '#0d1238', middle: '#242257', low: '#3a2a62', horizon: '#40305e', cloud: '#43306a', shadow: '#17163c', tintA: [.3, .16, .6], tintB: [.12, .1, .46], glow: [.03, .01, .04], sun: [0, 0, 0], ambient: [1.15, 1.05, 1.3], cover: .36, stars: .85, day: .02, shade: [10, 7, 24] },
    { at: 21.8, ink: '#e4ebfa', tone: '#8fc4ff', zenith: '#0a0f28', middle: '#161f48', low: '#1c2850', horizon: '#1a2140', cloud: '#2a3460', shadow: '#10162e', tintA: [.14, .24, .7], tintB: [.09, .1, .44], glow: [0, 0, 0], sun: [0, 0, 0], ambient: [1.05, 1.02, 1.12], cover: .3, stars: 1, day: 0, shade: [6, 6, 16] },
];

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const lerp = (a, b, amount) => a + (b - a) * amount;
const wrap = (value, size) => ((value % size) + size) % size;

function develop(tone) {
    const y = tone ** 2.1;
    const a = 2.43 * y - 2.51;
    const b = .59 * y - .03;
    return (-b - Math.sqrt(Math.max(b * b - .56 * a * y, 0))) / (2 * a) / 1.35;
}

const PRINT = ['ink', 'tone'];
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255);

function mixLooks(a, b, amount) {
    return Object.fromEntries(Object.keys(a).map(key => {
        if (typeof a[key] === 'number') return [key, lerp(a[key], b[key], amount)];
        const [from, to, finish] = typeof a[key] === 'string' ? [channels(a[key]), channels(b[key]), PRINT.includes(key) ? value => value * 255 : develop] : [a[key], b[key], value => value];
        return [key, from.map((value, i) => finish(lerp(value, to[i], amount)))];
    }));
}

function lookAt(hour) {
    const next = LOOKS.findIndex(({ at }) => at > hour);
    const after = next < 0 ? LOOKS[0] : LOOKS[next];
    const before = LOOKS.at(next < 0 ? -1 : next - 1);
    const amount = (hour - before.at) / ((next < 0 ? 24 : after.at) - before.at);
    return mixLooks(before, after, amount);
}

function daylight(yearDay) {
    const tilt = -.4091 * Math.cos(2 * Math.PI * (yearDay + 10) / 365.25);
    return Math.acos(clamp((-.01454 - Math.sin(LATITUDE) * Math.sin(tilt)) / (Math.cos(LATITUDE) * Math.cos(tilt)), -1, 1)) * 24 / Math.PI;
}

function noonAt(yearDay) {
    const turn = 2 * Math.PI * (yearDay - 81) / 364;
    return 12 - (LONGITUDE - 120) / 15 - (9.87 * Math.sin(2 * turn) - 7.53 * Math.cos(turn) - 1.5 * Math.sin(turn)) / 60;
}

function solarHour(clock, length, noon) {
    const rise = noon - length / 2;
    const set = noon + length / 2;
    if (clock >= rise && clock <= set) return 6 + (clock - rise) / length * 12;
    return wrap(18 + wrap(clock - set, 24) / (24 - length) * 12, 24);
}

function orbit(hour, height, bend) {
    const turn = wrap(hour - 6, 24) / 12;
    const up = Math.sin(turn * Math.PI);
    const rise = Math.sign(up) * Math.abs(up) ** bend * height;
    const across = turn < 1 ? lerp(-.46, .46, turn) : lerp(.46, -.46, turn - 1);
    return [Math.sin(across) * Math.cos(rise), Math.sin(rise), -Math.cos(across) * Math.cos(rise)];
}

function heavens(now) {
    const sidereal = (18.697374558 + 24.06570982441908 * (now / DAY - 10957.5) + LONGITUDE / 15) / 12 * Math.PI;
    const cos = Math.cos(sidereal);
    const sin = Math.sin(sidereal);
    const high = Math.cos(LATITUDE);
    const far = Math.sin(LATITUDE);
    return [sin, -cos, 0, high * cos, high * sin, far, -far * cos, -far * sin, high];
}

function overcast(tone, amount, weight = .72) {
    const grey = tone[0] * .25 + tone[1] * .6 + tone[2] * .15;
    return tone.map((value, i) => lerp(value, grey * [.86, .98, 1.16][i] * weight, amount));
}

function minuteColour(now) {
    const turn = now / HOUR % 1 * 6;
    return [5, 3, 1].map(shift => 255 * (.42 + .58 * (1 - clamp(Math.min((shift + turn) % 6, 4 - (shift + turn) % 6), 0, 1))));
}

export function sunHeight(now) {
    const local = now + TAIWAN;
    const yearDay = (local - Date.UTC(new Date(local).getUTCFullYear(), 0, 1)) / DAY;
    const tilt = -.4091 * Math.cos(2 * Math.PI * (yearDay + 10) / 365.25);
    const turn = (wrap(local, DAY) / HOUR - noonAt(yearDay)) * Math.PI / 12;
    return Math.asin(Math.sin(LATITUDE) * Math.sin(tilt) + Math.cos(LATITUDE) * Math.cos(tilt) * Math.cos(turn)) * 180 / Math.PI;
}

const COVER = [[0, .1], [.2, .42], [.45, .54], [.78, .67], [1, .95]];

function coverOf(cloud) {
    const i = Math.max(1, COVER.findIndex(([amount]) => amount >= cloud));
    const [from, low] = COVER[i - 1];
    const [to, high] = COVER[i];
    return lerp(low, high, clamp((cloud - from) / (to - from)));
}

function moodOf({ cloud, rain, fog, storm }, day) {
    const gloom = clamp((cloud - .78) / .22);
    const sunny = clamp(1 - cloud / .6) * (1 - fog) * (1 - rain);
    const wet = clamp(rain * 1.9);
    const vivid = lerp(lerp(1 + sunny * .4, .5, Math.max(gloom, wet)), .3, fog);
    const dark = (1 + sunny * .4) * (1 - gloom * .2) * (1 - clamp(rain) * .46) * (1 - storm * .42);
    return { sunny: sunny * day, vivid: lerp(vivid, 1, storm * .35), light: lerp(lerp(1, dark, .6), dark, day) };
}

function tintOf(tone, { rain, fog, storm }, sunny) {
    const washes = [[[255, 206, 84], sunny * .5], [[104, 178, 255], clamp(rain * 1.6) * .6], [[222, 230, 236], fog * .7], [[178, 140, 255], storm * .8]];
    return washes.reduce((mixed, [colour, amount]) => mixed.map((value, i) => lerp(value, colour[i], amount)), tone);
}

export function skyAt(now, weather, present = now) {
    const local = now + TAIWAN;
    const clock = wrap(local, DAY) / HOUR;
    const yearDay = (local - Date.UTC(new Date(local).getUTCFullYear(), 0, 1)) / DAY;
    const hour = solarHour(clock, daylight(yearDay), noonAt(yearDay));
    const age = wrap((now - NEW_MOON) / DAY / LUNATION, 1);
    const moon = orbit(hour - age * 24, .33, 1);
    const grey = clamp(Math.max((weather.cloud - .6) / .4, weather.rain * 2));
    const moonlight = (1 - Math.cos(age * 2 * Math.PI)) / 2 * clamp(moon[1] * 8 + .2) * (1 - grey * .75);
    const look = lookAt(hour);
    const warmth = clamp((weather.temperature - 22) / 12, -1);
    const dull = Object.fromEntries(Object.entries({ zenith: .6, middle: .6, low: .62, horizon: .62, cloud: .15, shadow: .2 }).map(([key, weight]) => [key, overcast(look[key], grey * .78, weight).map(value => value * (1 - weather.rain * .42))]));
    const wheel = minuteColour(present);
    const mood = moodOf(weather, look.day);
    const tone = tintOf(look.tone.map((value, i) => lerp(lerp(lerp(value, [176, 208, 236][i], grey * .2), (warmth > 0 ? [255, 164, 92] : [150, 212, 255])[i], Math.abs(warmth) * .38), wheel[i], .3)), weather, mood.sunny);
    const dim = (tone, amount) => tone.map(value => value * (1 - grey * amount));
    return {
        ...look,
        ...dull,
        glow: dim(look.glow, .8),
        sun: dim(look.sun, .9),
        sunAt: orbit(hour, .95, 1.6),
        moonAt: [...moon, age * 2 * Math.PI],
        moonlight,
        clear: 1 - grey * .94,
        cover: coverOf(weather.cloud),
        ...mood,
        shade: look.shade.map(value => value * lerp(1, mood.light, .8)),
        stars: look.stars * (1 - moonlight * .35) * (1 - weather.cloud * .85),
        ambient: overcast(look.ambient, grey * .45).map((value, i) => value + moonlight * (1 - look.day) * [.35, .45, .7][i]),
        tone,
        accent: tone.map(value => develop(value / 255 * .92)),
        letters: look.ink.map((value, i) => develop(lerp(value, look.tone[i], .1) / 255 * .95)),
        warmth,
        cold: clamp((19 - weather.temperature) / 14),
        dry: clamp((weather.temperature - 27) / 9) * (1 - weather.rain),
        slant: clamp(weather.wind[0] * .22, -.45, .45),
        rain: weather.rain,
        fog: weather.fog,
        heavens: heavens(now),
    };
}
