import { createShells } from './fireworks.mjs';

const HOUR = 3600000;
const EVENING = 21.5;
const shells = createShells();

export const { begin, cheer } = shells;

export function ageNow() {
    const today = new Date(Date.now() + 8 * HOUR);
    return today.getUTCFullYear() - 2011 - Number(today.getUTCMonth() < 3 || (today.getUTCMonth() === 3 && today.getUTCDate() < 27));
}

export function eveningOf(now) {
    const hour = (now + 8 * HOUR) % (24 * HOUR) / HOUR;
    return hour < 4.5 || hour > 19.5 ? now : now - (hour - EVENING) * HOUR;
}

export function ignite(view, time) {
    const way = view.aim.map((value, axis) => value - view.eye[axis]);
    const ahead = -way[2] / Math.hypot(...way);
    view.shells = [];
    if (ahead < .35) view.party = 0;
    if (view.party < .002) return;
    const half = Math.min(window.innerWidth / window.innerHeight / view.lens, 1.6);
    const middle = way[0] / -way[2] - view.shift[0] / view.lens;
    const top = Math.min(1.4, Math.max(.25, way[1] / -way[2] + (1 - view.shift[1]) / view.lens - .03));
    view.shells = shells.at(time, { middle, half, low: top * .6, high: top });
    view.field = { middle, width: half * 2.2, height: top * 1.25 };
    const glow = shells.glow(view.shells);
    view.sky = { ...view.sky, ambient: view.sky.ambient.map((value, i) => value + glow[i] * view.party) };
}
