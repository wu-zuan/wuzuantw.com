const painted = new Map();
const lerp = (a, b, amount) => a + (b - a) * amount;

export function paint(name, value) {
    if (painted.get(name) === value) return;
    painted.set(name, value);
    document.body.style.setProperty(name, value);
}

export function colourText(sky) {
    const colour = tone => `rgb(${tone.map(Math.round).join(' ')})`;
    const veil = Math.min(1, Math.max(0, sky.day * 1.7));
    paint('--shade', sky.shade.map(Math.round).join(' '));
    paint('--day', veil.toFixed(2));
    paint('--film-ink', colour(sky.ink));
    paint('--text-color', colour(sky.ink.map(value => value * .95)));
    paint('--text-muted', colour(sky.ink.map(value => value * lerp(.68, .87, veil))));
    paint('--tone', colour(sky.tone));
}
