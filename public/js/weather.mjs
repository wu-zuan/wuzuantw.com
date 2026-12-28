const REFRESH = 600000;
const CALM = { temperature: 22, cloud: .3, rain: 0, fog: 0, storm: 0, wind: [.5, 0], name: '', known: false };
const COVER = { FEW: .2, SCT: .45, BKN: .78, OVC: 1, OVX: 1, VV: 1 };

let latest = CALM;
let fetchedAt = 0;
let asking = false;

function nameOf(sky, cloud) {
    if (/TS/.test(sky)) return '雷雨';
    if (/RA/.test(sky)) return /\+/.test(sky) ? '大雨' : /-/.test(sky) ? '小雨' : '雨';
    if (/DZ/.test(sky)) return '毛毛雨';
    if (/FG/.test(sky)) return '霧';
    if (/BR/.test(sky)) return '薄霧';
    if (/HZ/.test(sky)) return '霾';
    return cloud > .95 ? '陰' : cloud > .7 ? '多雲' : cloud > .15 ? '晴時多雲' : '晴';
}

const vapour = degrees => Math.exp(17.625 * degrees / (243.04 + degrees));

function read({ temperature, dewpoint, pressure, windFrom, windSpeed, weather, clouds }) {
    const sky = weather.split(' ').filter(part => !part.startsWith('VC')).join(' ');
    const cloud = clouds.reduce((most, cover) => Math.max(most, COVER[cover] ?? 0), 0);
    const from = windFrom * Math.PI / 180;
    const force = windSpeed / 11;
    return {
        temperature,
        pressure,
        humidity: vapour(dewpoint) / vapour(temperature) * 100,
        speed: windSpeed * 1.852,
        cloud,
        rain: /RA/.test(sky) ? (/\+/.test(sky) ? .95 : /-/.test(sky) ? .35 : .62) : /DZ/.test(sky) ? .25 : 0,
        fog: /FG/.test(sky) ? 1 : /BR/.test(sky) ? .35 : /HZ/.test(sky) ? .25 : 0,
        storm: /TS/.test(sky) ? 1 : 0,
        wind: [Math.sin(from) * force, -Math.cos(from) * force],
        name: nameOf(sky, cloud),
        known: true,
    };
}

async function refresh(arrived) {
    if (asking || document.hidden || (latest.known && Date.now() - fetchedAt < REFRESH)) return;
    asking = true;
    const before = fetchedAt;
    try {
        const response = await fetch('/weather.json');
        if (response.ok) {
            latest = read(await response.json());
            fetchedAt = Date.now();
        }
    } catch {}
    asking = false;
    if (fetchedAt !== before) arrived();
}

export function watchWeather(arrived) {
    const update = () => refresh(arrived);
    update();
    setInterval(update, 15000);
    document.addEventListener('visibilitychange', update);
}

export const weatherNow = () => latest;

export function easeWeather(from, target, elapsed) {
    const ease = (a, b) => a + (b - a) * (1 - Math.exp(-elapsed * 3.2));
    return {
        ...target,
        ...Object.fromEntries(['temperature', 'cloud', 'rain', 'fog', 'storm'].map(key => [key, ease(from[key], target[key])])),
        wind: from.wind.map((value, i) => ease(value, target.wind[i])),
    };
}
