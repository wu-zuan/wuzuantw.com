import { createShow } from './fireworks.mjs';

const FACETS = 30;
const SHARDS = 9;
const SLABS = 4;
const DUST = 360;
const GEM_CENTER = [0, 4.85, 0];
const GEM_SCALE = .0235;

const sceneVertex = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const sceneFragment = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 uRes;
uniform vec2 uShift;
uniform vec3 uEye, uRight, uUp, uFront;
uniform vec3 uGemCenter, uCorePoint;
uniform vec2 uGemTurn;
uniform vec4 uCoreScreen;
uniform vec4 uFigure;
uniform vec4 uGem[${FACETS}];
uniform vec4 uShardBall[${SHARDS}];
uniform vec4 uShardSlab[${SHARDS * SLABS}];
uniform sampler2D uProfile, uPortrait, uOutline, uGlyphs, uWorks, uFaceMap, uFire;
uniform vec4 uShow;
uniform vec4 uName;
uniform float uTall, uParty, uClean;
uniform vec3 uField;
uniform float uDust;
uniform vec3 uTintA, uTintB;
uniform vec3 uZenith, uMiddle, uLow, uHorizon, uCloud, uShadow, uGlow, uSunTone, uAmbient, uSunAt;
uniform vec4 uMoonAt;
uniform mat3 uHeavens;
uniform vec2 uFlow;
uniform vec3 uInk, uTone;
uniform float uSecond;
uniform float uStars, uDay, uCover, uMoonlight, uLamp, uClear, uWarmth, uRain, uFog, uBolt, uSlant, uCold, uDry, uSunny, uVivid, uLight, uStrike;
uniform float uFacing;
uniform float uTime, uLens, uCore, uKey, uExposure, uFlash, uStreak, uRun;

const float IOR = 2.1;
const float GEM_SCALE = ${GEM_SCALE};

vec3 develop(vec3 tone) {
    vec3 y = pow(tone, vec3(2.1));
    vec3 a = 2.43 * y - 2.51, b = .59 * y - .03;
    return (-b - sqrt(max(b * b - .56 * a * y, 0.0))) / (2.0 * a) / 1.35;
}

float hash21(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

vec4 hash43(vec3 p) {
    vec4 q = fract(vec4(p.xyzx) * vec4(.1031, .1030, .0973, .1099));
    q += dot(q, q.wzxy + 33.33);
    return fract((q.xxyz + q.yzzw) * q.zywx);
}

float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}

float noise3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = i.z * 37.0, b = a + 37.0;
    vec2 o = vec2(1, 0);
    float lo = mix(mix(hash21(i.xy + a), hash21(i.xy + o.xy + a), f.x), mix(hash21(i.xy + o.yx + a), hash21(i.xy + o.xx + a), f.x), f.y);
    float hi = mix(mix(hash21(i.xy + b), hash21(i.xy + o.xy + b), f.x), mix(hash21(i.xy + o.yx + b), hash21(i.xy + o.xx + b), f.x), f.y);
    return mix(lo, hi, f.z);
}

float fbm3(vec3 p) {
    return noise3(p) * .53 + noise3(p * 2.1 + 7.0) * .29 + noise3(p * 4.3 + 19.0) * .18;
}

float ground2(vec2 p) {
    return noise2(p * .35) * .9 + noise2(p * 1.3 + 9.0) * .34 + noise2(p * 4.7) * .1 + noise2(p * 13.0) * .035;
}

vec3 stars(vec3 d, float scale, float rarity) {
    vec3 p = d * scale;
    vec4 h = hash43(floor(p));
    float r = length(fract(p) - .5 - (h.xyz - .5) * .55);
    float twinkle = .7 + .3 * sin(uTime * (1.0 + h.x * 2.5) + h.y * 40.0);
    float light = step(rarity, h.w) * exp(-r * r * 60.0 * max(uLens * uLens * .5, 1.0)) * twinkle;
    return light * mix(vec3(.62, .8, 1.0), vec3(1.0, .86, .74), h.y * h.y);
}

vec3 horizon() {
    return uHorizon + (uTintA + uTintB) * .009 * uLamp;
}

vec3 skyline(vec3 d) {
    float h = max(d.y, 0.0);
    float haze = .8 + .4 * noise2(vec2(d.x * 3.0 + uTime * .01, h * 9.0));
    return (uTintA * exp(-h * 8.5) * .05 + uTintB * exp(-h * 2.6) * .022) * haze;
}

float billow(vec2 q) {
    return noise2(q) * .48 + noise2(q * 2.1 + 5.0) * .26 + noise2(q * 4.4 + 11.0) * .15 + noise2(q * 9.3 + 3.0) * .08 + noise2(q * 19.0) * .04;
}

float billow3(vec2 q) {
    return noise2(q) * .52 + noise2(q * 2.1 + 5.0) * .3 + noise2(q * 4.4 + 11.0) * .18;
}

vec3 air(vec3 d) {
    float h = max(d.y, 0.0);
    float n = noise3(d * 2.6 + 4.0) * .6 + noise3(d * 5.5 + 11.0) * .4;
    vec3 c = mix(mix(uLow, uMiddle, smoothstep(0.0, .15, h)), uZenith, smoothstep(.1, .46, h));
    c *= mix(.82, .95, uDay) + n * mix(.36, .1, uDay);
    float toSun = sqrt(max(2.0 - 2.0 * dot(d, uSunAt), 0.0));
    c += uGlow * (exp(-toSun * 5.0) * .32 + exp(-toSun * 17.0) * .6);
    c += uSunTone * uSunny * exp(-toSun * 4.2) * .22;
    if (uCover > .01) {
        vec2 q = d.xz / (h + .16) * vec2(1.5, 1.9) + uFlow;
        q += (vec2(noise2(q * 1.3 + 40.0 + uTime * .07), noise2(q * 1.3 + 70.0 - uTime * .06)) - .5) * .9;
        float body = billow(q);
        float cloud = smoothstep(1.0 - uCover, 1.22 - uCover, body);
        if (cloud > .002) {
            float shade = smoothstep(-.16, .2, billow3(q + normalize(uSunAt.xz - d.xz * .6 + .001) * .34) - body);
            vec3 tone = mix(uCloud, uShadow, clamp(shade * .8 + (body + uCover - 1.0) * .5, 0.0, 1.0)) + uGlow * exp(-toSun * 4.0) * .2 + vec3(.5, .62, 1.0) * uBolt * smoothstep(.3, .75, body);
            c = mix(c, tone, cloud * smoothstep(.015, .13, h) * mix(.55, .94, uDay));
        }
    }
    c += skyline(d) * (.3 + .7 * uCore);
    c += uTone * exp(-h * 7.0) * (.02 + .05 * uDay);
    return mix(c, horizon(), exp(-h * 26.0 / (1.0 + uFog * 6.0)) * mix(.75, .96, uFog));
}

vec4 moon(vec3 d) {
    vec3 across = normalize(cross(uMoonAt.xyz, vec3(0, 1, 0)));
    vec2 q = vec2(dot(d, across), dot(d, cross(across, uMoonAt.xyz))) / .034;
    float r2 = dot(q, q);
    if (r2 > 1.0 || dot(d, uMoonAt.xyz) < 0.0) return vec4(0);
    vec3 n = vec3(q, sqrt(1.0 - r2));
    float bright = smoothstep(-.08, .3, dot(n, vec3(sin(uMoonAt.w), 0.0, -cos(uMoonAt.w))));
    float seas = smoothstep(.42, .66, noise2(q * 1.7 + 3.0) * .7 + noise2(q * 4.6) * .3);
    float craters = noise2(q * 11.0) * .16;
    return vec4(develop(vec3(.93, .92, .86) * (1.0 - seas * .24 - craters)) * bright * .8, smoothstep(1.0, .9, r2));
}

vec3 orbs(vec3 d) {
    float toSun = 2.0 - 2.0 * dot(d, uSunAt);
    float toMoon = sqrt(max(2.0 - 2.0 * dot(d, uMoonAt.xyz), 0.0));
    vec3 c = (uSunTone * 2.2 + uGlow) * smoothstep(.0011, .0008, toSun);
    c += vec3(.32, .42, .62) * uMoonlight * (1.0 - uDay * .9) * (exp(-toMoon * 9.0) * .06 + exp(-toMoon * 34.0) * .16);
    vec4 disc = moon(d);
    return (c + disc.rgb * disc.a * (1.0 - uDay * .6)) * uClear;
}

vec3 fire(vec3 d) {
    if (uParty < .002 || d.z > -.05) return vec3(0);
    vec2 at = (d.xy / -d.z - vec2(uField.x, 0)) / uField.yz;
    if (at.x < 0.0 || at.x > 1.0 || at.y < 0.0 || at.y > 1.0) return vec3(0);
    vec3 burn = texture(uFire, at).rgb;
    return burn * (.7 + burn * 2.6) * uParty;
}

vec3 sky(vec3 d) {
    vec3 c = air(d);
    c += orbs(d) + fire(d);
    if (uStars > .01) {
        vec3 e = uHeavens * d;
        float clear = uStars * smoothstep(.0, .08, d.y) * (1.0 - moon(d).a);
        float off = dot(e, vec3(-.8677, -.1981, .456));
        float river = exp(-off * off * 26.0) * (.55 + .45 * smoothstep(-.4, 1.0, dot(e, vec3(-.0549, -.8734, -.4838))));
        float veins = fbm3(e * 9.0) * .5 + fbm3(e * 27.0 + 9.0) * .5;
        c += (stars(e, 150.0, .94 - river * .16) * 2.2 + stars(e, 70.0, .95) * 4.0) * clear * (.35 + .65 * uDust);
        c += mix(vec3(.05, .07, .15), vec3(.13, .1, .13), veins) * river * smoothstep(.34, .72, veins) * clear * .8;
    }
    vec3 apex = normalize(uGemCenter + vec3(-.9 * uGemTurn.x, 4.7, 0.0) - uEye);
    float plume = exp(-dot(d - apex, d - apex) * 230.0);
    if (plume > .004 && uDay < .9) c += (stars(d, 118.0, .72) * 2.2 + stars(d + .31, 74.0, .8) * 3.0) * plume * (.1 + .9 * uCore) * (1.0 - uDay);
    return c + vec3(.006, .009, .026) * plume * uLamp;
}

vec3 studio(vec3 d) {
    vec3 c = mix(vec3(.13, .07, .08), vec3(.012, .02, .05), smoothstep(-.6, .15, d.y));
    c += vec3(.03, .05, .11) * smoothstep(.1, .9, d.y);
    c += vec3(.82, .95, 1.0) * 3.8 * smoothstep(.72, 1.0, dot(d, normalize(vec3(.62, .66, .42))));
    c += vec3(.0, .72, .86) * 1.7 * smoothstep(.78, .98, dot(d, normalize(vec3(-.75, .22, .55))));
    c += vec3(.2, .1, .8) * .8 * smoothstep(.7, 1.0, dot(d, normalize(vec3(.35, .12, -.92))));
    c += vec3(1.0, .56, .42) * 1.1 * smoothstep(.72, .98, dot(d, normalize(vec3(-.3, -.85, .35))));
    c += vec3(.7, .85, 1.0) * 1.1 * smoothstep(.93, .97, dot(d, normalize(vec3(-.3, .9, -.2))));
    return c * uKey + stars(d, 26.0, .86) * 1.6 * (.15 + uKey);
}

bool gemHit(vec3 o, vec3 d, out float enter, out float leave, out vec3 nIn, out vec3 nOut) {
    enter = -1e5;
    leave = 1e5;
    nIn = vec3(0, 1, 0);
    nOut = vec3(0, 1, 0);
    for (int i = 0; i < ${FACETS}; i++) {
        float a = dot(uGem[i].xyz, d);
        float b = uGem[i].w - dot(uGem[i].xyz, o);
        float t = b / (abs(a) < 1e-5 ? 1e-5 : a);
        if (a < 0.0) { if (t > enter) { enter = t; nIn = uGem[i].xyz; } }
        else if (t < leave) { leave = t; nOut = uGem[i].xyz; }
    }
    return enter < leave && leave > 0.0;
}

float gemEdge(vec3 p, vec3 face) {
    float nearest = 1e3;
    for (int i = 0; i < ${FACETS}; i++) {
        float along = dot(uGem[i].xyz, face);
        if (along > .9999) continue;
        nearest = min(nearest, (uGem[i].w - dot(uGem[i].xyz, p)) / sqrt(1.0 - along * along));
    }
    return nearest;
}

vec3 coreGlow(vec3 o, vec3 d, float len) {
    float t = clamp(dot(uCorePoint - o, d), 0.0, len);
    float r = length(o + d * t - uCorePoint);
    return uCore * (1.0 - .85 * uShow.z) * (vec3(.55, 1.0, .95) * .9 * exp(-r * r * 11.0) + vec3(.06, .42, .44) * .22 * exp(-r * 1.3));
}

vec2 gemUv(vec3 p) {
    vec2 q = vec2(p.x * uGemTurn.x - p.z * uGemTurn.y, p.y);
    return vec2(258.0, 230.0) + vec2(q.x, -q.y) / GEM_SCALE;
}

vec3 gemPaint(vec3 p) {
    vec2 at = gemUv(p);
    vec2 body = (at - vec2(262.0, 404.0)) / vec2(26.0, 46.0);
    float hole = smoothstep(1.25, .8, length(body));
    vec3 paint = texture(uPortrait, at / 512.0).rgb;
    vec3 patch1 = texture(uPortrait, (at + vec2(-46.0, -6.0)) / 512.0).rgb;
    vec3 patch2 = texture(uPortrait, (at + vec2(48.0, -8.0)) / 512.0).rgb;
    paint = mix(paint, mix(patch1, patch2, smoothstep(236.0, 288.0, at.x)), hole);
    float grey = dot(paint, vec3(.3, .55, .15));
    paint = clamp(mix(vec3(grey), paint, 1.1), paint * .6, vec3(1.0));
    paint = develop(paint);
    if (uShow.z < .002) return paint;
    vec2 facet = texture(uFaceMap, at / 512.0).rg;
    float face = floor(facet.r * 10.2 + .5);
    if (face < .5) return paint;
    float order = .08 + .84 * fract(face * .618);
    float work = uShow.y > order ? 1.0 - uShow.x : uShow.x;
    float turning = smoothstep(.14, 0.0, abs(uShow.y - order)) * step(.001, uShow.y);
    vec2 bend = (vec2(fract(face * .37), fract(face * .73)) - .5) * (9.0 - 9.0 * uClean + 90.0 * turning);
    vec2 cell = clamp((at + bend - vec2(56.0, 36.0)) / 400.0, .004, .996);
    vec3 shown = develop(texture(uWorks, vec2((work + cell.x) * .5, cell.y)).rgb);
    paint *= mix(1.0, mix(.34, .1, uClean), uShow.z);
    paint += shown * (1.0 + .6 * uClean) * uShow.z * uShow.w * (1.0 - .5 * turning);
    return paint + vec3(.3, .5, .5) * (facet.g * .09 + turning * .2) * uShow.z;
}

float gemCover(vec3 p) {
    vec2 at = gemUv(p);
    float edge = texture(uOutline, at / 512.0).r;
    return smoothstep(mix(1.2, 3.0, smoothstep(360.0, 430.0, at.y)), -1.5, edge);
}

vec3 gemDust(vec3 p) {
    vec3 q = vec3(p.x * uGemTurn.x - p.z * uGemTurn.y, p.y, p.x * uGemTurn.y + p.z * uGemTurn.x);
    float low = smoothstep(.6, -2.6, q.y) + .5 * smoothstep(1.8, 3.6, abs(q.x));
    vec3 tone = mix(vec3(.75, .92, 1.0), vec3(1.0, .68, .56), smoothstep(-.4, -2.4, q.y));
    return tone * (stars(q, 9.0, .9) + stars(q + 3.7, 17.0, .9) * .7 + stars(q + 9.1, 31.0, .92) * .5) * (.12 + low);
}

vec3 gemColor(vec3 o, vec3 d, float enter, vec3 nIn, float dist) {
    vec3 c = vec3(0);
    vec3 p = o, dir = d;
    float gain = 1.0;
    float outside = step(0.0, enter);
    float light = .1 + .9 * uCore;
    if (enter > 0.0) {
        p = o + d * enter;
        float cosine = max(dot(-d, nIn), 0.0);
        float fresnel = .05 + .95 * pow(1.0 - cosine, 5.0);
        c += studio(reflect(d, nIn)) * fresnel * .05;
        dir = refract(d, nIn, 1.0 / IOR);
        c += gemPaint(p + dir * .04) * (.92 + .08 * sin(uTime * .7)) * light * mix(vec3(1.0), uAmbient * .3 + .35, uDay * .8);
        if (uDay > .02) {
            vec3 off = reflect(d, nIn);
            c += mix(uLow, uZenith, smoothstep(0.0, .6, abs(off.y))) * (.03 + fresnel) * .22 * uDay;
            c += uSunTone * pow(max(dot(off, uSunAt), 0.0), 40.0) * .5;
        }
        c += (gemDust(p) + gemDust(p + dir * .9) * .7) * light * .3;
        float line = 1.0 - smoothstep(0.0, .012 + dist * .0016, gemEdge(p, nIn));
        c += line * vec3(.8, .82, .78) * (.004 + .016 * uCore);
        gain = (1.0 - fresnel) * .03;
    }
    vec3 tint = vec3(1);
    for (int i = 0; i < 5; i++) {
        float a, b;
        vec3 na, nb;
        gemHit(p - dir * .002, dir, a, b, na, nb);
        b = max(b, .001);
        c += gain * tint * coreGlow(p, dir, b);
        p += dir * b;
        c += gain * tint * gemPaint(p) * light * .5;
        vec3 r = refract(dir, -nb, IOR - .05);
        vec3 g = refract(dir, -nb, IOR);
        vec3 v = refract(dir, -nb, IOR + .07);
        float cosine = max(dot(dir, nb), 0.0);
        float bounce = dot(g, g) < .5 ? 1.0 : .1 + .9 * pow(1.0 - cosine, 4.0);
        vec3 through = vec3(dot(r, r) < .5 ? 0.0 : studio(r).r, dot(g, g) < .5 ? 0.0 : studio(g).g, dot(v, v) < .5 ? 0.0 : studio(v).b);
        c += gain * tint * mix(through, vec3(dot(through, vec3(.33))), outside * .85) * (1.0 - bounce * step(bounce, .999)) * mix(.8, .06, outside);
        gain *= max(bounce, .3);
        tint *= vec3(.86, .95, .99);
        dir = reflect(dir, nb);
    }
    return c;
}

float capsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 q = p - a, e = b - a;
    return length(q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0)) - r;
}

float blend(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * .25;
}

vec2 profileUv(vec2 p) {
    return vec2((p.x + .55) / 1.1, (p.y + .1) / 2.1);
}

float profile(vec2 p) {
    vec2 uv = profileUv(p);
    vec2 inside = clamp(uv, .01, .99);
    return texture(uProfile, inside).r + length((uv - inside) * vec2(1.1, 2.1));
}

float leg(vec3 p, float side, float swing) {
    float lift = max(0.0, cos(swing));
    float reach = sin(swing) * .3;
    vec3 hip = vec3(side * .085, .9, .02);
    vec3 foot = vec3(side * .1, .08 + lift * .1, -reach);
    vec3 knee = mix(hip, foot, .5) + vec3(0.0, .01, -.05 - lift * .09);
    float d = blend(capsule(p, hip, knee, .088), capsule(p, knee, foot, .066), .05);
    return blend(d, capsule(p, foot, foot + vec3(0.0, -.025, -.14), .055), .03);
}

float figure(vec3 p) {
    float phase = uFigure.z;
    p.y -= abs(cos(phase)) * .025 * uFigure.w;
    float side = abs(p.x);
    float cut = profile(vec2(-p.z, p.y));
    float head = smoothstep(1.46, 1.54, p.y);
    float torso = smoothstep(.86, .98, p.y);
    float width = mix(mix(.17, .235 - .05 * smoothstep(1.28, 1.5, p.y), torso), .1, head);
    float round = mix(mix(.06, .13, torso), .095, head);
    vec2 q = vec2(cut, side - width) + round;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - round;
    if (uFigure.w > .5) {
        d = max(d, .84 - p.y);
        d = blend(d, min(leg(p, -1.0, phase), leg(p, 1.0, phase + 3.14159)), .06);
    }
    vec3 arm = vec3(side, p.yz);
    float sleeve = blend(capsule(arm, vec3(.2, 1.36, .02), vec3(.262, 1.1, .05), .07), capsule(arm, vec3(.262, 1.1, .05), vec3(.2, .93, -.1), .06), .04);
    return blend(d, sleeve, .04) * .85;
}

vec3 figureTone(vec3 p, vec3 n) {
    vec2 uv = vec2(259.0 - p.z * 54.4, 462.7 - p.y * 54.4) / 512.0;
    vec3 paint = texture(uPortrait, uv).rgb;
    paint = min(develop(paint), vec3(.16));
    return mix(develop(vec3(.1, .1, .15)), paint, smoothstep(.35, .8, abs(n.x)) * step(uFigure.w, .5));
}

vec3 toFigure(vec3 v) {
    float c = cos(uFacing), s = sin(uFacing);
    return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s);
}

vec3 fromFigure(vec3 v) {
    float c = cos(uFacing), s = sin(uFacing);
    return vec3(v.x * c - v.z * s, v.y, v.z * c + v.x * s);
}

float figureShadow(vec3 p) {
    vec3 a = vec3(uFigure.x, 0.0, uFigure.y);
    vec3 toLight = uGemCenter - p;
    float flat2 = dot(toLight.xz, toLight.xz);
    float t = clamp(dot(a.xz - p.xz, toLight.xz) / flat2, 0.0, 1.0);
    vec3 q = p + toLight * t;
    float side = length(q.xz - a.xz);
    float inside = smoothstep(.34, .1, side) * smoothstep(1.95, 1.5, q.y);
    return 1.0 - .6 * inside * smoothstep(5.0, .5, side + length(p.xz - a.xz));
}

vec3 lit(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss) {
    vec3 l = uGemCenter - vec3(0, 3.0, 0) - p;
    float r2 = dot(l, l);
    l /= sqrt(r2);
    float fall = 30.0 / (14.0 + r2);
    float diffuse = max(dot(n, l), 0.0);
    float spec = pow(max(dot(reflect(v, n), l), 0.0), 24.0) * gloss;
    vec3 c = albedo * (vec3(.02, .028, .05) * uAmbient * (.4 + .6 * n.y) + uSunTone * max(dot(n, uSunAt), 0.0) * .16 + vec3(1.0, .8, .78) * diffuse * fall * uLamp);
    c += vec3(1.0, .88, .84) * spec * fall * uLamp;
    return c;
}

float clockHand(vec2 p) {
    float behind = mod(uSecond / 60.0 * 6.2831853 - atan(p.x, -p.y), 6.2831853);
    return exp(-behind * 4.2) + exp(-behind * 26.0) * .9 + smoothstep(6.24, 6.2831853, behind);
}

float skyClock(vec3 o, vec3 d) {
    if (d.z > -.05) return 0.0;
    vec2 p = (o + d * (-o.z / d.z) - uGemCenter).xy;
    float away = length(p);
    float behind = mod(uSecond / 60.0 * 6.2831853 - atan(p.x, p.y), 6.2831853);
    float beam = exp(-behind * 2.6) * .55 + exp(-behind * 16.0) * .6 + smoothstep(6.2, 6.2831853, behind) * 1.1;
    return (beam * smoothstep(1.5, 5.0, away) * exp(-away * .03)) * (.3 + .7 * uName.w);
}

float passing(vec2 p) {
    float shade = uDay * min(uCover * 1.6, 1.0);
    return shade < .01 ? 0.0 : smoothstep(.36, .66, noise2(p * .16 + uFlow * 1.6)) * shade;
}

float sunlit(vec3 p) {
    float enter, leave;
    vec3 a, b;
    float open = 1.0;
    if (gemHit(p - uGemCenter, uSunAt, enter, leave, a, b)) open -= .62 * smoothstep(0.0, 1.6, leave - enter);
    vec2 flat2 = normalize(uSunAt.xz);
    vec2 gap = vec2(uFigure.x, uFigure.y) - p.xz;
    float along = dot(gap, flat2);
    float height = along * uSunAt.y / max(length(uSunAt.xz), .001);
    float side = abs(dot(gap, vec2(-flat2.y, flat2.x)));
    return open * (1.0 - .6 * smoothstep(.26, .12, side) * smoothstep(1.85, 1.6, height) * step(0.0, along));
}

vec3 groundColor(vec3 p, vec3 d, float t) {
    vec2 e = vec2(.03 + t * .002, 0);
    float h = ground2(p.xz);
    vec3 n = normalize(vec3(h - ground2(p.xz + e.xy), e.x * 1.3, h - ground2(p.xz + e.yx)));
    float radius = length(p.xz * vec2(.8, 1.0));
    float angle = atan(p.x, p.z);
    vec3 dirt = mix(vec3(.085, .076, .112), vec3(.15, .128, .165), h);
    vec3 c = develop(dirt) * (.55 + .45 * uLamp) * uAmbient;
    c += lit(p, n, d, vec3(.15, .115, .13), .05) * .42;
    float fan = noise2(vec2(angle * 13.0, radius * .35 - uTime * .05)) * .65 + noise2(vec2(angle * 41.0, radius * .7)) * .35;
    float beam = pow(fan, 3.2) * 3.4;
    vec3 heat = mix(vec3(1.0, .64, .55), vec3(.95, .42, .36), smoothstep(1.0, 6.0, radius));
    heat = mix(heat, vec3(.3, .5, .85), smoothstep(-3.0, -8.0, p.x) * .7);
    heat = mix(heat, mix(uTintA, uTintB, smoothstep(-5.0, 5.0, p.x)) * 1.15, smoothstep(.6, 5.0, radius) * .22);
    c += heat * uLamp * (exp(-radius * .9) * .95 + exp(-radius * .4) * beam * .36) * (.45 + h * .6);
    vec2 cell = floor(p.xz * 15.0);
    vec2 spot = fract(p.xz * 15.0) - .5;
    float glint = step(.982, hash21(cell)) * smoothstep(.3, .05, length(spot)) * (.4 + .6 * sin(uTime * 1.3 + hash21(cell + 9.0) * 60.0));
    c += vec3(1.0, .82, .76) * max(glint, 0.0) * exp(-radius * .3) * uLamp * .8;
    vec2 pebble = fract(p.xz * 1.7 + noise2(p.xz) * .4) - .5;
    float stone = step(.8, hash21(floor(p.xz * 1.7 + noise2(p.xz) * .4))) * smoothstep(.2, .1, length(pebble * vec2(1.0, 1.4)));
    c *= 1.0 - stone * .2;
    if (uSunTone.r > .02 && uSunAt.y > 0.0) c += develop(dirt) * uSunTone * max(dot(n, uSunAt), 0.0) * 1.6 * sunlit(p);
    return c * mix(1.0, figureShadow(p), .35 + .65 * (1.0 - uDay));
}

float shardHit(vec3 o, vec3 d, out vec3 normal, out float edge) {
    float best = 1e5;
    edge = 1.0;
    for (int s = 0; s < ${SHARDS}; s++) {
        vec3 q = o - uShardBall[s].xyz;
        float b = dot(q, d);
        if (b * b - dot(q, q) + uShardBall[s].w * uShardBall[s].w < 0.0) continue;
        float enter = -1e5, leave = 1e5, second = -1e5;
        vec3 n = vec3(0);
        for (int i = 0; i < ${SLABS}; i++) {
            vec4 slab = uShardSlab[s * ${SLABS} + i];
            float a = dot(slab.xyz, d);
            float inv = 1.0 / (abs(a) < 1e-5 ? 1e-5 : a);
            float mid = -dot(slab.xyz, q) * inv;
            float span = slab.w * abs(inv);
            if (mid - span > enter) { second = enter; enter = mid - span; n = -sign(a) * slab.xyz; }
            else second = max(second, mid - span);
            leave = min(leave, mid + span);
        }
        if (enter < leave && enter > 0.0 && enter < best) { best = enter; normal = n; edge = enter - second; }
    }
    return best;
}

float glyph(vec2 p, float lod) {
    float side = step(0.0, p.x);
    vec2 cell = vec2(p.x - mix(-uName.x, uName.x, side), p.y - uName.z) / vec2(uName.y, uName.y * uTall) + .5;
    vec2 inside = step(0.0, cell) * step(cell, vec2(1.0));
    return textureLod(uGlyphs, vec2((cell.x + side) * .5, 1.0 - cell.y), lod).r * inside.x * inside.y;
}

float nameShade(vec3 o, vec3 d) {
    if (uName.w < .002 || uDay < .02 || d.z > -.05) return 0.0;
    vec2 p = (o + d * ((-2.6 - o.z) / d.z)).xy;
    vec2 away = abs(vec2(abs(p.x) - uName.x, p.y - uName.z)) / (uName.y * vec2(.5, uTall * .5));
    float halo = smoothstep(1.35, .55, length(away));
    float close = glyph(p, 5.0) * .5 + glyph(p + vec2(.1, .12), 6.0) * .5;
    return clamp(halo * .42 + close * .6, 0.0, .8) * uDay * uName.w;
}

vec4 nameColor(vec3 o, vec3 d, out float dist) {
    const float FACE = -2.2;
    const float THICK = .42;
    dist = 1e5;
    if (uName.w < .002 || d.z > -.05) return vec4(0);
    vec3 face = o + d * ((FACE - o.z) / d.z);
    if (abs(abs(face.x) - uName.x) > uName.y || abs(face.y - uName.z) > uName.y) return vec4(0);
    float cover = 0.0;
    float wall = 0.0;
    vec3 p = face;
    for (int i = 0; i < 16; i++) {
        vec3 q = o + d * ((FACE - THICK * float(i) / 15.0 - o.z) / d.z);
        float ink = smoothstep(.3, .7, glyph(q.xy, 1.0));
        if (i == 0) cover = ink;
        else if (ink > wall) {
            wall = ink;
            p = q;
        }
        if (wall > .95) break;
    }
    if (cover > .5) p = face;
    vec2 e = vec2(uName.y * .006, 0);
    vec2 slope = vec2(glyph(p.xy - e.xy, 1.6) - glyph(p.xy + e.xy, 1.6), glyph(p.xy - e.yx, 1.6) - glyph(p.xy + e.yx, 1.6));
    vec3 l = uGemCenter + uCorePoint - p;
    float away = length(l);
    l /= away;
    float fall = min(pow(8.0 / away, 3.4), 2.4) * uCore;
    vec3 front = normalize(vec3(slope * .9, 1.0));
    vec3 edge = normalize(vec3(slope, .05));
    vec3 stone = uInk * (.86 + .14 * noise2(p.xy * vec2(2.0, 7.0)));
    stone *= mix(vec3(1.0), mix(uTintA, uTintB, smoothstep(-6.0, 6.0, p.x)) + .35, .1);
    vec3 faceTone = stone * (mix(vec3(.05, .062, .092) * uAmbient, uAmbient * .17, uDay) + vec3(.93, 1.0, .98) * sqrt(max(dot(front, l), 0.0)) * fall * .95);
    faceTone += vec3(.7, 1.0, .98) * pow(max(dot(reflect(d, front), l), 0.0), 12.0) * fall * .5;
    vec3 wallTone = stone * (vec3(.006, .009, .016) * uAmbient + vec3(.2, .62, .62) * pow(max(dot(edge, l), 0.0), 2.0) * fall * .05);
    dist = (p.z - o.z) / d.z;
    return vec4(mix(wallTone, faceTone, cover), max(cover, wall) * uName.w);
}

vec3 mirrored(vec3 p, vec3 d, float t) {
    float calm = (.0035 + .011 * smoothstep(4.0, 30.0, t)) * (1.0 + uRain * 4.0);
    vec2 flow = p.xz * vec2(1.6, 4.2) + vec2(uTime * .05, uTime * .16);
    vec2 ripple = vec2(noise2(flow) - .5, noise2(flow + 31.0) - .5) + (vec2(noise2(flow * 3.7) - .5, noise2(flow * 3.7 + 17.0) - .5)) * .45;
    vec2 rings = vec2(0);
    if (uRain > .01 && t < 34.0) {
        for (int i = 0; i < 2; i++) {
            vec2 at = p.xz * (1.5 + float(i) * .8) + float(i) * 7.7;
            vec2 cell = floor(at);
            float beat = uTime * 1.1 + hash21(cell + 3.0) * 9.0;
            vec2 spot = fract(at) - .5 - (vec2(hash21(cell + floor(beat)), hash21(cell + floor(beat) + 31.0)) - .5) * .4;
            float reach = length(spot);
            float age = fract(beat);
            rings += spot / max(reach, .01) * sin((reach - age * .32) * 70.0) * smoothstep(.06, .0, abs(reach - age * .32)) * (1.0 - age) * step(hash21(cell + floor(beat) + 60.0), uRain * 1.3);
        }
        rings *= .05 * smoothstep(34.0, 8.0, t);
    }
    vec3 r = reflect(d, normalize(vec3(ripple.x * calm * 2.0 + rings.x, 1.0, ripple.y * calm * 5.0 + rings.y)));
    r.y = max(r.y, .002);
    vec3 c = air(r) + orbs(r) + fire(r) * 3.0;
    float far;
    vec4 name = nameColor(p, r, far);
    c = mix(c, name.rgb * .22, name.a * .7);
    float enter, leave;
    vec3 nIn, nOut;
    if (gemHit(p - uGemCenter, r, enter, leave, nIn, nOut) && enter > 0.0) {
        vec3 q = p - uGemCenter + r * enter;
        c = mix(c, gemPaint(q) * (.1 + .9 * uCore), gemCover(q));
    }
    float reach = (uFigure.y - p.z) / r.z;
    if (reach > 0.0) {
        vec3 q = p + r * reach;
        vec3 local = toFigure(vec3(q.x - uFigure.x, q.y, 0.0));
        c *= 1.0 - .88 * smoothstep(.03, -.01, profile(vec2(local.z, q.y)));
    }
    return c;
}

float zigzag(float y, float seed) {
    return (noise2(vec2(y * 3.0, seed)) - .5) * .5 + (noise2(vec2(y * 11.0, seed + 9.0)) - .5) * .16 + (noise2(vec2(y * 37.0, seed + 21.0)) - .5) * .05;
}

float strike(vec2 at) {
    float seed = uStrike * 71.0;
    float side = uStrike < .5 ? -1.0 : 1.0;
    float x = side * (.45 + fract(uStrike * 7.31) * .85);
    float gap = abs(at.x - x - zigzag(at.y, seed));
    float light = exp(-gap * 420.0) * 5.0 + exp(-gap * 34.0) * .5;
    for (int i = 0; i < 3; i++) {
        float fork = .75 - float(i) * .24;
        float down = fork - at.y;
        if (down < 0.0 || down > .42) continue;
        float lean = (hash21(vec2(seed, float(i))) > .5 ? 1.0 : -1.0) * down * .75;
        float branch = abs(at.x - x - zigzag(fork, seed) - lean - (zigzag(at.y, seed + 40.0 + float(i)) - zigzag(fork, seed + 40.0 + float(i))));
        light += (exp(-branch * 620.0) * 2.4 + exp(-branch * 60.0) * .16) * (1.0 - down / .42);
    }
    return light;
}

vec2 lensDrops(vec2 at) {
    vec2 bend = vec2(0);
    for (int i = 0; i < 2; i++) {
        float size = i == 0 ? 5.0 : 9.0;
        vec2 grid = at * size + float(i) * 17.3;
        vec2 cell = floor(grid);
        vec4 dice = hash43(vec3(cell, float(i) + 3.0));
        float life = fract(uTime * (.07 + dice.z * .08) + dice.w);
        vec2 spot = (dice.xy - .5) * .5;
        spot.y -= smoothstep(.45, 1.0, life) * smoothstep(.5, .9, uRain) * .5;
        vec2 away = fract(grid) - .5 - spot;
        away.y *= .82;
        float reach = (.1 + dice.y * .15) * smoothstep(0.0, .06, life) * smoothstep(1.0, .82, life);
        float drop = step(dice.w, .1 + uRain * .3) * smoothstep(reach, reach * .55, length(away));
        bend -= away * drop * 1.15;
    }
    return bend;
}

vec3 film(vec3 c) {
    c = max(c - .004, 0.0);
    return clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0.0, 1.0);
}

void main() {
    vec2 screen = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    vec2 drops = uRain > .05 ? lensDrops(screen) * (.25 + .75 * uName.w) : vec2(0);
    vec2 uv = screen - uShift + drops;
    vec3 d = normalize(uv.x * uRight + uv.y * uUp + uLens * uFront);
    float heat = uDry * uDay;
    if (heat > .01) d.x += (noise2(vec2(uv.x * 30.0, uv.y * 60.0 - uTime * 2.4)) - .5) * heat * .009 * exp(-abs(d.y) * 26.0);
    vec3 o = uEye;
    vec3 gemEye = o - uGemCenter;

    float depth = 1e5;
    vec3 c;
    if (d.y < -.0005) {
        depth = -o.y / d.y;
        vec3 p = o + d * depth;
        c = groundColor(p, d, depth);
        float pools = smoothstep(.2, .62, noise2(p.xz * .23 + 7.0) * .7 + noise2(p.xz * .9) * .3);
        float sheen = (.1 + .9 * pow(1.0 + d.y, 4.0)) * mix(.42, .9, pools) * (1.0 - uDay * .7 * smoothstep(.05, .2, -d.y)) * (1.0 - .94 * smoothstep(.15, .29, -d.y));
        sheen *= 1.0 - uDry * .7;
        c *= 1.0 + uDry * vec3(.7, .45, .2);
        if (uCold > .01 && depth < 40.0) {
            float rime = smoothstep(.92 - uCold * .5, 1.12 - uCold * .4, noise2(p.xz * .9 + 20.0) * .6 + noise2(p.xz * 5.0) * .3 + noise2(p.xz * 23.0) * .25) * smoothstep(40.0, 14.0, depth);
            c = mix(c, vec3(.5, .62, .78) * (uAmbient * .06 + uSunTone * .08 + uLamp * .12 * exp(-length(p.xz) * .2)) * (.6 + .8 * noise2(p.xz * 60.0)), rime * .8);
            sheen *= 1.0 - rime * .75;
        }
        if (sheen > .015) c = mix(c, mirrored(p, d, depth), sheen);
        float spread = length(p.xz);
        c *= 1.0 + (.24 - passing(p.xz) * .56) * uDay * min(uCover * 1.6, 1.0);
        c += uTone * (clockHand(p.xz) * smoothstep(.4, 1.8, spread) * exp(-spread * .085) * .3) * (.32 + uDay * .75);
        vec3 haze = horizon();
        c = mix(haze, c, exp(-depth * depth * .00055 * (1.0 + uFog * 5.0)));
    } else {
        float tick = skyClock(o, d);
        c = sky(d) * (1.0 - nameShade(o, d) * .8);
        c = c * (1.0 + tick * mix(1.1, .3, uDay)) + uTone * tick * mix(.035, .17, uDay);
        if (uBolt > .02) c += vec3(.72, .78, 1.0) * strike(screen) * uBolt * 1.6;
    }

    vec3 shardNormal;
    float shardEdge;
    float shard = shardHit(o, d, shardNormal, shardEdge);
    if (shard < depth) {
        depth = shard;
        vec3 p = o + d * shard;
        vec2 grain = abs(fract(vec2(p.x + p.z * .8, p.y + p.z * .3) * .16) * 2.0 - 1.0);
        vec3 rock = texture(uPortrait, mix(vec2(425.0, 392.0), vec2(505.0, 498.0), grain) / 512.0).rgb;
        shardNormal = normalize(shardNormal + (vec3(noise3(p * 3.1), noise3(p * 3.1 + 40.0), noise3(p * 3.1 + 80.0)) - .5) * .08);
        float facing = .55 + .45 * shardNormal.y + .3 * max(dot(shardNormal, normalize(vec3(-p.x, 1.5, -p.z))), 0.0);
        c = develop(rock * 1.25) * facing * (.35 + .65 * uLamp) * mix(vec3(1.0), uAmbient, .7) + lit(p, shardNormal, d, rock * .3, .1);
        c += vec3(.75, .62, .6) * smoothstep(.04, .0, shardEdge) * .07 * uLamp + uSunTone * develop(rock) * max(dot(shardNormal, uSunAt), 0.0) * 1.4;
        if (uCold > .01) {
            float rime = smoothstep(.95 - uCold * .8, 1.35 - uCold * .6, shardNormal.y * .7 + noise3(p * 4.0) * .5 + noise3(p * 17.0) * .35 + smoothstep(.1, .0, shardEdge) * .3);
            c = mix(c, vec3(.5, .62, .78) * (uAmbient * .075 + uSunTone * .12 + uLamp * .05) * (.75 + .5 * noise3(p * 40.0)), rime * .85);
        }
        c *= 1.0 + (.2 - passing(p.xz) * .5) * uDay;
        c += uTone * clockHand(p.xz) * (.05 + .16 * max(dot(shardNormal, normalize(vec3(-p.x, 1.2, -p.z))), 0.0)) * (.4 + uDay * .8);
        c = mix(min(horizon(), vec3(.3)) * .85, c, exp(-shard * (mix(.022, .009, uDay) + uFog * .05)));
    }

    c = mix(dot(c, vec3(.25, .6, .15)) * vec3(.93, 1.0, 1.1), c, depth == shard ? min(uVivid, .8) : uVivid) * uLight;
    c += vec3(.3, .36, .6) * uBolt * .16;

    float nameDepth;
    vec4 name = nameColor(o, d, nameDepth);
    if (nameDepth < depth && name.a > 0.0) {
        float tick = skyClock(o, d);
        c = mix(c, name.rgb * (1.0 + tick * .55) + uTone * tick * .07, name.a);
    }

    float enter, leave;
    vec3 nIn, nOut;
    if (gemHit(gemEye, d, enter, leave, nIn, nOut) && max(enter, 0.0) < depth) {
        vec3 gem = gemColor(gemEye, d, enter, nIn, max(enter, 0.0));
        float cover = enter > 0.0 ? gemCover(gemEye + d * enter) : 1.0;
        c = mix(c, gem, cover);
        if (cover > .5) depth = max(enter, 0.0);
    }

    vec3 ball = vec3(uFigure.x, .95, uFigure.y) - o;
    float along = dot(ball, d);
    if (along > 0.0 && dot(ball, ball) - along * along < 1.1 && along - 1.1 < depth) {
        float t = max(along - 1.1, 0.0);
        vec3 origin = toFigure(o - vec3(uFigure.x, 0.0, uFigure.y));
        vec3 ray = toFigure(d);
        float hit = 1.0;
        for (int i = 0; i < 60; i++) {
            hit = figure(origin + ray * t);
            if (hit < .0015 || t > along + 1.1) break;
            t += hit * .9;
        }
        if (hit < .006 && t < depth) {
            vec3 p = origin + ray * t;
            vec2 e = vec2(.004, -.004);
            vec3 n = normalize(e.xyy * figure(p + e.xyy) + e.yyx * figure(p + e.yyx) + e.yxy * figure(p + e.yxy) + e.xxx * figure(p + e.xxx));
            vec3 world = o + d * t;
            vec3 tone = figureTone(p, n);
            n = fromFigure(n);
            c = lit(world, n, d, tone, .06) * .35 + tone * (.2 + .32 * uLamp) * uAmbient;
            vec3 l = normalize(uGemCenter - world);
            float rim = pow(1.0 - max(dot(n, -d), 0.0), 3.4);
            c += rim * vec3(.75, .8, .8) * uLamp * .16 * max(dot(n, l) + .3, 0.0);
            c += rim * vec3(.06, .075, .12) * .4 * uAmbient;
            c += vec3(1.0, .6, .45) * max(-n.y, 0.0) * .06 * uLamp;
        }
    }

    float cold = clamp(uCold * 2.0, 0.0, 1.0);
    if (cold > .01) {
        vec2 mouth = (o + d * ((uFigure.y - o.z) / d.z)).xy - vec2(uFigure.x + .13, 1.56);
        float age = fract(uTime / 3.8);
        vec2 puff = (mouth - vec2(.06 + age * .5, age * .16)) / (.05 + age * .24);
        float mist = smoothstep(1.0, .1, length(puff)) * (.35 + .9 * noise2(mouth * 11.0 - vec2(uTime * .5, 0.0)));
        c += mist * cold * smoothstep(0.0, .06, age) * pow(1.0 - age, 1.6) * (uLow * .5 + vec3(.3, .34, .4));
    }
    if (uFog > .01) {
        vec2 bank = vec2(d.x / max(-d.z, .2) * 2.2 + uTime * .06, d.y * 6.0 - uTime * .015);
        float roll = noise2(bank) * .55 + noise2(bank * 2.3 + vec2(uTime * .05, 9.0)) * .3 + noise2(bank * 5.1 + 3.0) * .15;
        float veil = smoothstep(.22, .72, roll) * .6 + .3 + .18 * exp(-abs(d.y) * 9.0);
        vec3 mist = vec3(dot(horizon(), vec3(.25, .6, .15))) * vec3(.95, 1.0, 1.06) + .004;
        c = mix(c, mist, clamp(uFog * veil, 0.0, .74) * (1.0 - exp(-min(depth, 60.0) * .085)));
    }
    float reach = clamp(dot(uGemCenter - o, d), 0.0, depth);
    float miss = length(o + d * reach - uGemCenter);
    c += uLamp * (vec3(.006, .016, .024) * exp(-miss * .3) + vec3(.004, .004, .009) * exp(-miss * .12)) * smoothstep(0.0, 8.0, reach) * smoothstep(1.5, 5.0, miss);

    vec2 q = (screen - uCoreScreen.xy) / uCoreScreen.w;
    float r = length(q);
    float spikes = 0.0;
    for (int i = 0; i < 3; i++) {
        float a = .32 + float(i) * 1.0472;
        vec2 axis = vec2(cos(a), sin(a));
        spikes += exp(-abs(dot(q, vec2(-axis.y, axis.x))) * 420.0) * exp(-abs(dot(q, axis)) * (i == 1 ? 9.0 : 13.0));
    }
    float streak = exp(-abs(q.y) * 260.0) * exp(-abs(q.x) * 1.5);
    float flare = uCoreScreen.z * uCore;
    c += flare * (vec3(.6, 1.0, 1.0) * spikes * .5 * (.85 + .15 * sin(uTime * 1.1)) + vec3(.1, .5, .6) * streak * .012 + vec3(.4, 1.0, .92) * .0018 / (r * r * 16.0 + .004) + vec3(.03, .15, .15) * exp(-r * 6.0) * .12);
    c += uFlash * (vec3(.45, .95, 1.0) * exp(-r * 2.4) * .9 + vec3(.008, .014, .02));

    if (uRain > .01) {
        float water = 0.0;
        for (int i = 0; i < 4; i++) {
            float far = float(i);
            vec2 at = vec2(screen.x + screen.y * uSlant, screen.y) * (.7 + far * .65);
            at = vec2(at.x * 24.0 + far * 13.0, at.y * .9 + uTime * (4.4 - far * .6));
            float lane = floor(at.x);
            at.y += hash21(vec2(lane, far)) * 17.0;
            float drop = hash21(vec2(lane, floor(at.y) + far * 90.0));
            float along = fract(at.y);
            water += step(drop, uRain * .8) * smoothstep(.07 + uRain * .05, .0, abs(fract(at.x) - .5)) * smoothstep(0.0, .05, along) * smoothstep(.3 + uRain * .35, .05, along) * (.62 - far * .11);
        }
        float sheet = smoothstep(.35, .8, noise2(vec2(screen.x * 1.6 + screen.y * uSlant * 1.6 + uTime * .5, screen.y * .5 + uTime * 1.4)));
        c = mix(c, uLow * uLight * .6 + .02, smoothstep(.5, 1.0, uRain) * (.16 + sheet * .3) * (1.0 - exp(-min(depth, 60.0) * .05)));
        c += water * (uLow * .5 * uLight + vec3(.1, .115, .14)) * (.7 + uRain * .6);
        c += (length(drops) > 0.0 ? 1.0 : 0.0) * vec3(.02, .025, .035) * (1.0 + drops.y * 9.0);
    }
    if (uStreak > .01) {
        vec3 dash = vec3(0);
        for (int i = 0; i < 4; i++) {
            float far = float(i);
            vec2 at = vec2(screen.x * (13.0 + far * 11.0) + far * 7.3, screen.y * .42);
            float lane = floor(at.x);
            float seed = hash21(vec2(lane, far + 31.0));
            at.y += seed * 11.0 - uRun * (.42 - far * .07) * (.7 + seed * .6);
            float pick = hash21(vec2(lane, floor(at.y) + far * 57.0));
            float along = fract(at.y);
            float body = smoothstep(.0, .22, along) * smoothstep(.75, .3, along);
            float wide = smoothstep(.09 + far * .035, .0, abs(fract(at.x) - .5));
            dash += step(pick, .3) * body * wide * mix(vec3(1.0), mix(uTone, uLow * 2.0, seed), .55) * (.5 - far * .09);
        }
        c += dash * uStreak * smoothstep(.05, .75, abs(screen.x) + abs(screen.y) * .25) * (.55 + uDay * 1.1);
    }
    c *= vec3(1.0 + uWarmth * .25, 1.0 + uWarmth * .03, 1.0 - uWarmth * .3);
    c *= uExposure;
    c = film(c * 1.35);
    c = pow(c, vec3(1.0 / 2.1));
    vec2 edge = gl_FragCoord.xy / uRes - .5;
    c *= 1.0 - dot(edge, edge) * .6;
    c += (hash21(gl_FragCoord.xy + fract(uTime * 7.13) * 419.0) - .5) * .032 * min(uExposure * 2.0, 1.0);
    fragColor = vec4(c, 1.0);
}`;

const dustVertex = `#version 300 es
precision highp float;
uniform vec2 uRes, uShift;
uniform vec3 uEye, uRight, uUp, uFront;
uniform float uTime, uLens, uCore, uExposure, uStreak, uRun;
out float vLong;
out vec4 vTone;

vec3 random(float n) {
    return fract(sin(vec3(n, n + 71.3, n + 153.7) * vec3(12.9898, 78.233, 37.719)) * 43758.5453);
}

void main() {
    float id = float(gl_VertexID);
    vec3 h = random(id + 1.0);
    vec3 k = random(id + 501.0);
    vec3 box = vec3(26.0, 13.0, 26.0);
    vec3 drift = vec3(sin(uTime * .11 + k.x * 6.3) * .8 + uTime * .09, uTime * (.03 + k.y * .07) + uRun, sin(uTime * .09 + k.z * 6.3) * .8);
    vec3 p = mod(h * box + drift - uEye, box) - box * .5;
    vec3 v = vec3(dot(p, uRight), dot(p, uUp), dot(p, uFront));
    float blur = abs(1.0 / max(v.z, .4) - .09);
    float size = uRes.y * uLens * (.004 / max(v.z, .4) + blur * .0075) + 1.4;
    float fade = smoothstep(.5, 1.8, v.z) * smoothstep(13.0, 8.0, v.z) * step(0.0, p.y + uEye.y);
    vTone = vec4(mix(vec3(.62, .82, 1.0), vec3(1.0, .74, .64), step(.5, k.x)), fade * min(1.0, 42.0 / (size * size) + .035) * (.12 + .88 * uCore) * min(uExposure, 1.0) * (.15 + k.z * k.z * .6) * (1.0 + uStreak * 5.0));
    vec2 position = v.xy * uLens / max(v.z, .4) + uShift;
    gl_Position = fade > 0.0 ? vec4(position.x * uRes.y / uRes.x, position.y, 0.0, 1.0) : vec4(3.0, 3.0, 0.0, 1.0);
    size = min(size, 90.0);
    float reach = min(size + uStreak * uRes.y * .16 * min(uLens * 3.0 / max(v.z, .4), 1.0), 240.0);
    vLong = reach / size;
    gl_PointSize = reach;
}`;

const dustFragment = `#version 300 es
precision highp float;
in vec4 vTone;
out vec4 fragColor;
in float vLong;
void main() {
    vec2 at = abs(gl_PointCoord - .5) * 2.0 * vLong;
    float r = length(vec2(at.x, max(at.y - vLong + 1.0, 0.0)));
    float disc = smoothstep(1.0, .72, r) * (.65 + .35 * smoothstep(.3, .95, r));
    fragColor = vec4(vTone.rgb * vTone.a * disc, 1.0);
}`;

function seeded(seed) {
    let value = seed;
    return () => {
        value = (value * 16807) % 2147483647;
        return value / 2147483647;
    };
}

function normalize([x, y, z]) {
    const length = Math.hypot(x, y, z) || 1;
    return [x / length, y / length, z / length];
}

function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

const PORTRAIT_GEM = [
    [237, 29, 0], [346, 108, .1], [460, 219, 0], [414, 332, -.1], [302, 440, 0], [228, 438, .1], [148, 364, .1], [48, 250, 0], [143, 106, -.1],
    [289, 198, 3], [368, 208, 2.35], [313, 362, 1.55], [180, 238, 2.35], [226, 322, 1.95],
    [262, 180, -2.7], [205, 262, -2.4], [336, 266, -2.3],
];

function buildGem() {
    const corners = PORTRAIT_GEM.map(([x, y, z]) => [(x - 258) * GEM_SCALE, (230 - y) * GEM_SCALE, z]);
    const planes = [];
    for (let i = 0; i < corners.length; i++) {
        for (let j = i + 1; j < corners.length; j++) {
            for (let k = j + 1; k < corners.length; k++) {
                const minus = (a, b) => a.map((value, axis) => value - b[axis]);
                let normal = normalize(cross(minus(corners[j], corners[i]), minus(corners[k], corners[i])));
                let reach = dot(normal, corners[i]);
                if (reach < 0) {
                    normal = normal.map(value => -value);
                    reach = -reach;
                }
                if (corners.every(corner => dot(normal, corner) <= reach + 1e-6)) planes.push({ normal, reach });
            }
        }
    }
    return Array.from({ length: FACETS }, (_, i) => planes[i % planes.length]);
}

function buildShards() {
    const random = seeded(913);
    const placements = [
        [-7.1, .5, 8.2, 2.1, -.62], [-5.6, .1, 9.6, 1.1, -.95], [5.5, .3, 8.2, 2.3, .75],
        [3.6, -.05, 6.6, .85, .95], [-6.2, .5, .5, 1.3, -.4], [8.6, .8, 2.5, 2, .5],
        [-12, 1, -5, 2.4, .3], [11, .9, -7, 2.2, -.4], [2.6, .02, 7.6, .16, .5],
    ];
    const ball = [];
    const slab = [];
    for (const [x, y, z, size, lean] of placements) {
        ball.push(x, y, z, size * 1.5);
        const up = normalize([Math.sin(lean), Math.cos(lean), (random() - .5) * .7]);
        const side = normalize(cross(up, [random() - .5, .1, 1]));
        const face = cross(side, up);
        const mix = (a, b, c) => normalize([0, 1, 2].map(i => side[i] * a + up[i] * b + face[i] * c));
        slab.push(...mix(1, .24, .15), size * .42);
        slab.push(...mix(-.35, .2, 1), size * .48);
        slab.push(...mix(.75, -.1, .7), size * .5);
        slab.push(...mix(.5, 1, -.35), size * .86);
    }
    return { ball: new Float32Array(ball), slab: new Float32Array(slab) };
}

const PORTRAIT_OUTLINE = [
    425, 145, 470, 150, 497, 168, 507, 188, 494, 206, 480, 214, 472, 235, 464, 254, 472, 272, 489, 285, 491, 305, 479, 325, 458, 342, 474, 362, 492, 388, 507, 422, 520, 456, 532, 492, 537, 530, 543, 572, 550, 610, 560, 645, 565, 700, 562, 770, 555, 830, 543, 880, 532, 950, 523, 1010, 522, 1068, 545, 1083, 580, 1098, 590, 1112, 572, 1126, 530, 1122, 492, 1108, 462, 1088, 462, 1040, 470, 960, 477, 900, 480, 850, 476, 828, 464, 862, 456, 925, 449, 990, 441, 1050, 434, 1080, 414, 1098, 385, 1116, 352, 1130, 343, 1116, 362, 1090, 384, 1062, 389, 1000, 396, 930, 402, 860, 408, 780, 411, 700, 404, 674, 380, 668, 350, 655, 334, 630, 331, 590, 324, 540, 311, 490, 305, 440, 311, 390, 324, 350, 340, 326, 324, 318, 330, 300, 350, 297, 371, 300, 367, 280, 360, 250, 352, 220, 355, 190, 374, 165, 400, 150,
];

const GEM_OUTLINE = [
    237, 31, 262, 48, 300, 75, 332, 100, 350, 118, 362, 132, 378, 145, 392, 158, 405, 168, 418, 182, 440, 202, 458, 219,
    447, 245, 434, 270, 421, 300, 413, 315, 404, 335, 392, 352, 375, 370, 352, 392, 330, 413, 310, 428, 290, 435, 268, 436,
    245, 434, 225, 425, 205, 408, 180, 385, 155, 362, 135, 345, 115, 325, 95, 298, 75, 278, 58, 262, 47, 250, 60, 235,
    85, 208, 105, 185, 118, 165, 128, 145, 137, 125, 143, 107, 158, 102, 175, 110, 170, 128, 180, 115, 200, 85, 215, 62,
];

function outlineField(points, width, height, toPoint) {
    const outline = [];
    for (let i = 0; i < points.length; i += 2) outline.push([points[i], points[i + 1]]);
    const field = new Float32Array(width * height);
    for (let row = 0; row < height; row++) {
        for (let column = 0; column < width; column++) {
            const [x, y] = toPoint((column + .5) / width, (row + .5) / height);
            let nearest = Infinity;
            let inside = false;
            outline.forEach(([ax, ay], i) => {
                const [bx, by] = outline[(i + 1) % outline.length];
                const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
                const t = Math.min(1, Math.max(0, along));
                nearest = Math.min(nearest, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t));
                if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
            });
            field[row * width + column] = inside ? -nearest : nearest;
        }
    }
    return field;
}

function profileField(width, height) {
    return outlineField(PORTRAIT_OUTLINE, width, height, (u, v) => [440 + (u * 1.1 - .55) / .001837, 1127 - (v * 2.1 - .1) / .001837])
        .map(distance => distance * .001837);
}

function bindTexture(gl, unit, upload) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    upload();
}

function link(gl, vertex, fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const detail = gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader)).join('\n');
        throw new Error(detail || gl.getProgramInfoLog(program));
    }
    const locations = new Map();
    const at = name => {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
        return locations.get(name);
    };
    return { program, at };
}

const NAME_TALL = 1.301;
const WORDS_TALL = .56;

async function drawName() {
    const response = await fetch('/images/identity/wuzuan-name.svg');
    const drawing = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const sheet = document.createElement('canvas');
    const pen = sheet.getContext('2d');
    sheet.width = 2048;
    sheet.height = 1332;
    pen.fillStyle = '#fff';
    drawing.querySelectorAll('path').forEach(path => {
        const [x, y, scaleX, scaleY] = path.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
        pen.setTransform(sheet.width / 2060, 0, 0, sheet.height / 1340, 0, 0);
        pen.translate(x, y);
        pen.scale(scaleX, scaleY);
        pen.fill(new Path2D(path.getAttribute('d')));
    });
    return sheet;
}

async function drawWords([first, second]) {
    await document.fonts.load('700 500px "Wuzuan Ink"', first + second);
    const sheet = document.createElement('canvas');
    const pen = sheet.getContext('2d');
    sheet.width = 2048;
    sheet.height = Math.round(1024 * WORDS_TALL);
    pen.font = '700 480px "Wuzuan Ink"';
    pen.textAlign = 'center';
    pen.fillStyle = pen.strokeStyle = '#fff';
    pen.lineWidth = 16;
    pen.lineJoin = 'round';
    [...first, ...second].forEach((letter, i) => {
        const { actualBoundingBoxAscent: above, actualBoundingBoxDescent: below } = pen.measureText(letter);
        const place = [256 + i * 512, (sheet.height + above - below) / 2];
        pen.strokeText(letter, ...place);
        pen.fillText(letter, ...place);
    });
    return sheet;
}

const FACETS_SEEN = [
    [[237, 29], [289, 198], [180, 238], [143, 106]], [[143, 106], [180, 238], [48, 250]], [[289, 198], [313, 362], [226, 322]],
    [[289, 198], [226, 322], [180, 238]], [[289, 198], [368, 208], [313, 362]], [[368, 208], [460, 219], [414, 332], [313, 362]],
    [[237, 29], [346, 108], [368, 208], [289, 198]], [[346, 108], [460, 219], [368, 208]], [[180, 238], [226, 322], [148, 364], [48, 250]],
    [[226, 322], [313, 362], [414, 332], [302, 440], [228, 438], [148, 364]],
];

function outline(pen, corners) {
    pen.beginPath();
    corners.forEach(([x, y]) => pen.lineTo(x, y));
    pen.closePath();
}

function drawFacets() {
    const map = document.createElement('canvas');
    map.width = map.height = 1024;
    const marker = map.getContext('2d');
    marker.scale(2, 2);
    FACETS_SEEN.forEach((corners, i) => {
        outline(marker, corners);
        marker.fillStyle = marker.strokeStyle = `rgb(${(i + 1) * 25},0,0)`;
        marker.fill();
        marker.stroke();
    });
    marker.globalCompositeOperation = 'lighter';
    marker.strokeStyle = '#0f0';
    marker.lineWidth = .8;
    FACETS_SEEN.forEach(corners => {
        outline(marker, corners);
        marker.stroke();
    });
    return map;
}

export function createStage(canvas, words) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) return null;

    const scene = link(gl, sceneVertex, sceneFragment);
    const dust = link(gl, dustVertex, dustFragment);
    const facets = buildGem();
    const shards = buildShards();
    const gemPlanes = new Float32Array(FACETS * 4);
    gl.bindVertexArray(gl.createVertexArray());
    gl.useProgram(scene.program);
    gl.uniform4fv(scene.at('uShardBall'), shards.ball);
    gl.uniform4fv(scene.at('uShardSlab'), shards.slab);
    gl.uniform1i(scene.at('uProfile'), 0);
    gl.uniform1i(scene.at('uPortrait'), 1);
    gl.uniform1i(scene.at('uOutline'), 2);
    gl.uniform1i(scene.at('uGlyphs'), 3);
    gl.uniform1i(scene.at('uWorks'), 4);
    gl.uniform1i(scene.at('uFaceMap'), 5);
    gl.blendFunc(gl.ONE, gl.ONE);

    bindTexture(gl, 0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 128, 256, 0, gl.RED, gl.FLOAT, profileField(128, 256)));
    bindTexture(gl, 2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 256, 256, 0, gl.RED, gl.FLOAT, outlineField(GEM_OUTLINE, 256, 256, (u, v) => [u * 512, v * 512])));
    bindTexture(gl, 1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 40, 60, 255])));
    const portrait = new Image();
    const ready = new Promise(resolve => {
        portrait.addEventListener('load', () => {
            gl.activeTexture(gl.TEXTURE1);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, portrait);
            resolve();
        });
        portrait.addEventListener('error', resolve);
        setTimeout(resolve, 2500);
    });
    portrait.src = '/images/wuzuan-film.jpg';
    bindTexture(gl, 3, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)));
    let tall = NAME_TALL;
    const spell = words => (words ? drawWords(words) : drawName()).then(glyphs => {
        tall = words ? WORDS_TALL : NAME_TALL;
        gl.activeTexture(gl.TEXTURE3);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphs);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        return true;
    }, () => false);
    const lettering = spell(words);
    gl.uniform1i(scene.at('uFire'), 6);
    let burn = null;

    bindTexture(gl, 5, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawFacets()));
    bindTexture(gl, 4, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1600, 800, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = 800;
    const pen = sheet.getContext('2d');

    function engrave(slot, draw) {
        pen.setTransform(2, 0, 0, 2, 0, 0);
        pen.fillStyle = '#000';
        pen.fillRect(0, 0, 400, 400);
        pen.save();
        pen.beginPath();
        pen.rect(0, 0, 400, 400);
        pen.clip();
        draw(pen);
        pen.restore();
        gl.activeTexture(gl.TEXTURE4);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, slot * 800, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }

    let silhouette = [];

    function resize(width, height) {
        if (canvas.width === width && canvas.height === height) return;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
    }

    function render(view, time) {
        const front = normalize(view.aim.map((value, i) => value - view.eye[i]));
        const level = normalize(cross(front, [0, 1, 0]));
        const lift = cross(level, front);
        const cos = Math.cos(view.roll);
        const sin = Math.sin(view.roll);
        const right = level.map((value, i) => value * cos + lift[i] * sin);
        const up = lift.map((value, i) => value * cos - level[i] * sin);
        const center = [GEM_CENTER[0], GEM_CENTER[1] + Math.sin(time * .35) * .05, GEM_CENTER[2]];

        const turn = view.turn + Math.sin(time * .16) * .1;
        const turnCos = Math.cos(turn);
        const turnSin = Math.sin(turn);
        const [starX, starY] = [(289 - 258) * GEM_SCALE, (230 - 197) * GEM_SCALE];
        const core = [starX * turnCos + 2.6 * turnSin, starY, 2.6 * turnCos - starX * turnSin];
        const toCore = core.map((value, i) => center[i] + value - view.eye[i]);
        const coreDepth = dot(toCore, front);
        const coreScreen = [
            dot(toCore, right) * view.lens / Math.max(coreDepth, .1) + view.shift[0],
            dot(toCore, up) * view.lens / Math.max(coreDepth, .1) + view.shift[1],
            Math.min(1, Math.max(0, (coreDepth - 3) / 7)) * (1 - view.show[2] * .82),
            Math.min(1.2, Math.max(.3, view.lens / Math.max(coreDepth, .1) * 7.4)),
        ];

        facets.forEach(({ normal, reach }, i) => {
            gemPlanes[i * 4] = normal[0] * turnCos + normal[2] * turnSin;
            gemPlanes[i * 4 + 1] = normal[1];
            gemPlanes[i * 4 + 2] = normal[2] * turnCos - normal[0] * turnSin;
            gemPlanes[i * 4 + 3] = reach;
        });

        silhouette = PORTRAIT_GEM.slice(0, 8).map(([x, y, depth]) => {
            const across = (x - 258) * GEM_SCALE;
            const point = [across * turnCos + depth * turnSin, (230 - y) * GEM_SCALE, depth * turnCos - across * turnSin];
            const ray = point.map((value, i) => center[i] + value - view.eye[i]);
            const scale = view.lens / dot(ray, front);
            return [dot(ray, right) * scale + view.shift[0], dot(ray, up) * scale + view.shift[1]];
        });
        if (view.party > .002) {
            burn ??= createShow(gl, link, 6);
            const field = burn(view.shells, view.field);
            gl.useProgram(scene.program);
            gl.uniform3fv(scene.at('uField'), field);
        }
        for (const { program, at } of [scene, dust]) {
            gl.useProgram(program);
            gl.uniform2f(at('uRes'), canvas.width, canvas.height);
            gl.uniform2fv(at('uShift'), view.shift);
            gl.uniform3fv(at('uEye'), view.eye);
            gl.uniform3fv(at('uRight'), right);
            gl.uniform3fv(at('uUp'), up);
            gl.uniform3fv(at('uFront'), front);
            gl.uniform1f(at('uTime'), time);
            gl.uniform1f(at('uLens'), view.lens);
            gl.uniform1f(at('uCore'), view.core);
            gl.uniform1f(at('uStreak'), view.streak);
            gl.uniform1f(at('uRun'), view.run);
            gl.uniform1f(at('uExposure'), program === dust.program ? view.exposure * view.dust * (1 - view.sky.day * .85) : view.exposure);
        }

        gl.useProgram(scene.program);
        gl.uniform3fv(scene.at('uGemCenter'), center);
        gl.uniform3fv(scene.at('uCorePoint'), core);
        gl.uniform2f(scene.at('uGemTurn'), turnCos, turnSin);
        gl.uniform4fv(scene.at('uCoreScreen'), coreScreen);
        gl.uniform4f(scene.at('uFigure'), view.figure[0], view.figure[1], view.figure[1] * 4.5, view.stride);
        gl.uniform4fv(scene.at('uGem'), gemPlanes);
        gl.uniform1f(scene.at('uFacing'), view.facing);
        gl.uniform1f(scene.at('uKey'), view.key);
        gl.uniform1f(scene.at('uFlash'), view.flash);
        gl.uniform1f(scene.at('uDust'), view.dust);
        const { sky } = view;
        gl.uniform3fv(scene.at('uTintA'), sky.tintA);
        gl.uniform3fv(scene.at('uTintB'), sky.tintB);
        gl.uniform3fv(scene.at('uZenith'), sky.zenith);
        gl.uniform3fv(scene.at('uMiddle'), sky.middle);
        gl.uniform3fv(scene.at('uLow'), sky.low);
        gl.uniform3fv(scene.at('uHorizon'), sky.horizon);
        gl.uniform3fv(scene.at('uCloud'), sky.cloud);
        gl.uniform3fv(scene.at('uShadow'), sky.shadow);
        gl.uniform3fv(scene.at('uGlow'), sky.glow);
        gl.uniform3fv(scene.at('uSunTone'), sky.sun);
        gl.uniform3fv(scene.at('uAmbient'), sky.ambient);
        gl.uniform3fv(scene.at('uSunAt'), sky.sunAt);
        gl.uniform4fv(scene.at('uMoonAt'), sky.moonAt);
        gl.uniformMatrix3fv(scene.at('uHeavens'), false, sky.heavens);
        gl.uniform1f(scene.at('uStars'), sky.stars);
        gl.uniform1f(scene.at('uDay'), sky.day);
        gl.uniform1f(scene.at('uCover'), sky.cover);
        gl.uniform1f(scene.at('uMoonlight'), sky.moonlight);
        gl.uniform2fv(scene.at('uFlow'), view.flow);
        gl.uniform3fv(scene.at('uInk'), sky.letters);
        gl.uniform3fv(scene.at('uTone'), sky.accent);
        gl.uniform1f(scene.at('uSecond'), view.second);
        gl.uniform1f(scene.at('uClear'), sky.clear);
        gl.uniform1f(scene.at('uWarmth'), sky.warmth);
        gl.uniform1f(scene.at('uRain'), sky.rain);
        gl.uniform1f(scene.at('uFog'), sky.fog);
        gl.uniform1f(scene.at('uBolt'), view.bolt);
        gl.uniform1f(scene.at('uSlant'), sky.slant);
        gl.uniform1f(scene.at('uSunny'), sky.sunny);
        gl.uniform1f(scene.at('uVivid'), sky.vivid);
        gl.uniform1f(scene.at('uLight'), sky.light);
        gl.uniform1f(scene.at('uStrike'), view.strike);
        gl.uniform1f(scene.at('uCold'), sky.cold);
        gl.uniform1f(scene.at('uDry'), sky.dry);
        gl.uniform1f(scene.at('uLamp'), view.core * (1 - sky.day * .72));
        gl.uniform4fv(scene.at('uName'), view.letters);
        gl.uniform1f(scene.at('uTall'), tall);
        gl.uniform1f(scene.at('uParty'), burn ? view.party : 0);
        gl.uniform4fv(scene.at('uShow'), view.show);
        gl.uniform1f(scene.at('uClean'), view.clean ?? 0);
        gl.disable(gl.BLEND);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.useProgram(dust.program);
        gl.enable(gl.BLEND);
        gl.drawArrays(gl.POINTS, 0, DUST);
    }

    return { ready, lettering, spell, resize, render, silhouette: () => silhouette, engrave, isLost: () => gl.isContextLost() };
}
