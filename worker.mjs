import { taoyuanWeather } from './lib/weather.mjs';

export default {
    async fetch(request, env) {
        if (new URL(request.url).pathname !== '/weather.json') return env.ASSETS.fetch(request);
        try {
            return Response.json(await taoyuanWeather(), { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=1800' } });
        } catch (error) {
            console.error(error);
            return new Response(null, { status: 502 });
        }
    },
};
