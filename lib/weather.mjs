const SOURCE = 'https://aviationweather.gov/api/data/metar?ids=RCTP&format=json&hours=3';
const FRESH = 600000;

let kept = null;

export async function taoyuanWeather() {
    if (kept && Date.now() - kept.at < FRESH) return kept.report;
    try {
        const response = await fetch(SOURCE, {
            headers: { 'User-Agent': 'personal-site-weather/1.0' },
            signal: AbortSignal.timeout(8000),
            cf: { cacheTtl: FRESH / 1000, cacheEverything: true },
        });
        if (!response.ok) throw new Error(`Weather source answered ${response.status}`);
        const [latest] = (await response.json())
            .filter(({ temp }) => Number.isFinite(temp))
            .sort((a, b) => b.obsTime - a.obsTime);
        if (!latest) throw new Error('Weather source has no recent observation');
        const report = {
            temperature: latest.temp,
            dewpoint: latest.dewp ?? latest.temp,
            pressure: latest.altim ?? 1013,
            windFrom: Number(latest.wdir) || 0,
            windSpeed: latest.wspd ?? 0,
            weather: latest.wxString ?? '',
            clouds: (latest.clouds ?? []).map(({ cover }) => cover),
        };
        kept = { at: Date.now(), report };
        return report;
    } catch (error) {
        if (kept) return kept.report;
        throw error;
    }
}
