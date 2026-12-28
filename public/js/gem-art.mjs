import { getBirthdayState } from './birthday.mjs';

const CENTER = [200, 202];
const HULL = [[181, -7], [290, 72], [404, 183], [358, 296], [246, 404], [172, 402], [92, 328], [-8, 214], [87, 70]];
const FEW = {
    2: { size: 176, seats: [[108, 212], [290, 212]] },
    4: { size: 184, seats: [[196, 88], [98, 212], [290, 212], [196, 330]] },
};
const COUNT = { x: 302, y: 261, slope: .085, size: 22, colour: '#b8fff6' };
const cache = new Map();

function load(source) {
    if (!cache.has(source)) {
        cache.set(source, new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = source;
        }));
    }
    return cache.get(source);
}

function place(pen, image, width, height, [x, y] = CENTER) {
    const ratio = (image.naturalWidth || 1) / (image.naturalHeight || 1);
    const across = Math.min(width, height * ratio);
    pen.drawImage(image, x - across / 2, y - across / ratio / 2, across, across / ratio);
}

function repaint(image, size, treat) {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = size * 2;
    const pen = sheet.getContext('2d');
    pen.scale(2, 2);
    place(pen, image, size, size, [size / 2, size / 2]);
    treat(pen, size);
    return sheet;
}

function tint(colour) {
    return (pen, size) => {
        pen.globalCompositeOperation = 'source-in';
        pen.fillStyle = colour;
        pen.fillRect(0, 0, size, size);
    };
}

function negative(pen, size) {
    pen.globalCompositeOperation = 'difference';
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, size, size);
    pen.globalCompositeOperation = 'saturation';
    pen.fillStyle = '#808080';
    pen.fillRect(0, 0, size, size);
    pen.globalCompositeOperation = 'multiply';
    pen.drawImage(pen.canvas, 0, 0, size, size);
}

function rounded(pen, image, width, height, corner, backing = 'transparent', high = .5) {
    pen.save();
    pen.beginPath();
    pen.roundRect(CENTER[0] - width / 2, CENTER[1] - height / 2, width, height, corner);
    pen.fillStyle = backing;
    pen.fill();
    pen.clip();
    const ratio = image.naturalWidth / image.naturalHeight;
    const across = Math.max(width, height * ratio);
    pen.drawImage(image, CENTER[0] - across / 2, CENTER[1] - height / 2 - (across / ratio - height) * high, across, across / ratio);
    pen.restore();
}

export function picture(source, width, height = width) {
    return { key: source, span: width, draw: async () => {
        const image = await load(source);
        return pen => place(pen, image, width, height);
    } };
}

function countDown(pen) {
    const { isBirthday, days, ...rest } = getBirthdayState();
    const time = [rest.hours, rest.minutes, rest.seconds].map(value => String(value).padStart(2, '0')).join(':');
    pen.save();
    pen.transform(1, COUNT.slope, 0, 1, COUNT.x, COUNT.y);
    pen.font = `700 ${COUNT.size}px "Wuzuan Ink"`;
    pen.textAlign = 'center';
    pen.fillStyle = COUNT.colour;
    (isBirthday ? ['生日快樂！'] : [`${days} 天`, time]).forEach((line, i) => pen.fillText(line, 0, i * COUNT.size));
    pen.restore();
}

export function desktop(source, width) {
    return { key: source, span: width, live: true, draw: async () => {
        const [image] = await Promise.all([load(source), document.fonts.load('700 28px "Wuzuan Ink"', '0123456789:天生日快樂！')]);
        return pen => {
            place(pen, image, width, width);
            countDown(pen);
        };
    } };
}

export function numeral(number) {
    return { key: `numeral:${number}`, span: 300, draw: async () => {
        await document.fonts.load('700 190px "Wuzuan Ink"', '0123456789');
        return pen => {
            pen.fillStyle = '#000';
            pen.fillRect(0, 0, 400, 400);
            pen.font = '700 190px "Wuzuan Ink"';
            pen.textAlign = 'center';
            const { actualBoundingBoxAscent: above, actualBoundingBoxDescent: below } = pen.measureText(number);
            const middle = CENTER[1] + (above - below) / 2;
            const ice = pen.createLinearGradient(0, middle - above, 0, middle);
            ice.addColorStop(0, '#ffffff');
            ice.addColorStop(1, '#a5f2ee');
            pen.fillStyle = ice;
            pen.shadowColor = '#3fb4c4';
            pen.shadowBlur = 60;
            pen.fillText(number, CENTER[0], middle);
        };
    } };
}

export function portrait(source, high) {
    return { key: source, span: 290, draw: async () => {
        const image = await load(source);
        return pen => rounded(pen, image, 290, 290, 145, 'transparent', high);
    } };
}

function showcase(source) {
    return { key: `showcase:${source}`, span: 300, draw: async () => {
        const image = await load(source);
        return pen => {
            const light = pen.createRadialGradient(...CENTER, 0, ...CENTER, 190);
            light.addColorStop(0, '#8fa3b8');
            light.addColorStop(1, '#000');
            pen.fillStyle = light;
            pen.fillRect(0, 0, 400, 400);
            place(pen, image, 300, 300);
        };
    } };
}

function icon(card) {
    const name = card.querySelector('use').getAttribute('href').split('#')[1];
    return { key: `icon:${name}`, span: 270, draw: async () => {
        if (!cache.has('icons')) cache.set('icons', fetch('/images/identity/icons.svg').then(response => response.text()));
        const symbols = new DOMParser().parseFromString(await cache.get('icons'), 'image/svg+xml');
        const symbol = symbols.getElementById(name);
        const colour = getComputedStyle(card).getPropertyValue('--hue').trim();
        const drawing = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="${symbol.getAttribute('viewBox')}" fill="none" stroke="${colour}" color="${colour}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbol.innerHTML}</svg>`;
        const image = await load(`data:image/svg+xml,${encodeURIComponent(drawing)}`);
        return pen => place(pen, image, 240, 240);
    } };
}

function badge(card) {
    const frame = card.querySelector('.event-logo');
    const media = frame.querySelector('img, video');
    const source = media.getAttribute('poster') || media.getAttribute('src');
    if (!frame.classList.contains('logo-contain') && !frame.matches('[class*="hitcon"]')) return picture(source, 370, 300);
    return { key: `${source}:${card.style.getPropertyValue('--hue')}`, span: frame.matches('[class*="hitcon-20"]') ? 320 : 280, draw: async () => {
        const image = await load(source);
        if (frame.matches('[class*="hitcon-20"]')) {
            const hat = repaint(image, 400, tint(card.style.getPropertyValue('--hue')));
            return pen => pen.drawImage(hat, 0, 2, 400, 400);
        }
        if (frame.classList.contains('mopcon-2025-logo')) {
            const mark = repaint(image, 380, negative);
            return pen => pen.drawImage(mark, 10, 12, 380, 380);
        }
        if (frame.classList.contains('pycon-2026-logo')) return pen => {
            pen.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) place(pen, image, 560, 560);
        };
        return pen => place(pen, image, 270, 250);
    } };
}

function roomAround([x, y]) {
    return Math.min(...HULL.map(([ax, ay], i) => {
        const [bx, by] = HULL[(i + 1) % HULL.length];
        return ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / Math.hypot(bx - ax, by - ay);
    }));
}

function seatsFor(count) {
    if (FEW[count]) return FEW[count];
    for (let size = 230; size > 20; size -= 2) {
        for (const [shiftX, shiftY] of [[0, 0], [.5, 0], [0, .5], [.5, .5], [.25, .25], [.75, .25]]) {
            const seats = [];
            for (let row = -9; row <= 9; row++) {
                for (let column = -9; column <= 9; column++) {
                    const seat = [196 + (column + shiftX + (row & 1) / 2) * size, 196 + (row + shiftY) * size * .87];
                    if (roomAround(seat) >= size * .42) seats.push(seat);
                }
            }
            if (seats.length < count) continue;
            const nearest = seats.sort((a, b) => Math.hypot(a[0] - 196, a[1] - 196) - Math.hypot(b[0] - 196, b[1] - 196)).slice(0, count);
            return { size, seats: nearest.sort((a, b) => a[1] - b[1] || a[0] - b[0]) };
        }
    }
}

export function together(key, arts) {
    return { key: `together:${key}`, live: arts.some(art => art.live), draw: async () => {
        const results = await Promise.allSettled(arts.map(art => art.draw()));
        const drawn = arts.map((art, i) => ({ span: art.span, draw: results[i].value })).filter(({ draw }) => draw);
        const { size, seats } = seatsFor(drawn.length);
        return pen => drawn.forEach(({ span, draw }, i) => {
            const scale = size * .92 / span;
            pen.save();
            pen.translate(seats[i][0], seats[i][1]);
            pen.beginPath();
            pen.rect(-size / 2, -size / 2, size, size);
            pen.clip();
            pen.scale(scale, scale);
            pen.translate(-CENTER[0], -CENTER[1]);
            draw(pen);
            pen.restore();
        });
    } };
}

export function artOf(item) {
    if (item.matches('.skill-card, .feature-card')) return icon(item);
    if (item.matches('.singer-card, .wish-card')) {
        const source = item.querySelector('img')?.getAttribute('src');
        if (!source) return null;
        return item.matches('.wish-card') ? showcase(source) : portrait(source, .18);
    }
    if (item.matches('.event-card')) return badge(item);
    if (item.matches('.friend-card')) return portrait(item.querySelector('img').getAttribute('src'));
    if (item.matches('.team-card')) {
        const source = item.querySelector('img').getAttribute('src');
        return { key: source, span: 250, draw: async () => {
            const image = await load(source);
            return pen => rounded(pen, image, 240, 240, 34, '#fff');
        } };
    }
    return null;
}
