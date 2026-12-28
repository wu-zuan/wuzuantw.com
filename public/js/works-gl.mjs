import { getBirthdayState } from './birthday.mjs';

const DESK = { width: 1456, height: 856, sharpness: 1.5 };
const SITE = { x: 624, y: 296, width: 800, height: 500, scale: 800 / 1440 };
const SPOT = { x: 1008, y: 650, width: 380, height: 110, sharpness: 3 };
const vec = (...values) => `vec${values.length}(${values.map(value => value.toFixed(6)).join(', ')})`;

const VERTEX = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime, uEnter;
out vec4 fragColor;

float slab(vec2 p, vec2 size, float corner) {
    vec2 q = abs(p) - size + corner;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

mat2 spin(float angle) {
    float c = cos(angle), s = sin(angle);
    return mat2(c, -s, s, c);
}

float fade() {
    vec2 e = min(gl_FragCoord.xy, uRes - gl_FragCoord.xy) / uRes.y;
    return smoothstep(0.0, .16, min(e.x, e.y));
}

vec4 over(vec4 under, vec3 tone, float alpha) {
    return vec4(tone * alpha, alpha) + under * (1.0 - alpha);
}

vec3 studio(vec3 d) {
    vec3 c = mix(vec3(.02, .024, .035), vec3(.1, .115, .15), smoothstep(-.4, .9, d.y));
    c += vec3(.74, .86, 1.0) * 1.0 * smoothstep(.74, .98, dot(d, normalize(vec3(-.85, .45, .3))));
    c += vec3(1.0, .74, .52) * .4 * smoothstep(.76, 1.0, dot(d, normalize(vec3(.8, .25, -.35))));
    return c + vec3(1.0, .97, .93) * 1.1 * smoothstep(.93, .985, dot(d, normalize(vec3(.1, .9, -.4))));
}
`;

const GLOBE = `${HEAD}
uniform sampler2D uLand;
uniform vec4 uTurn;
uniform float uRadius;

void main() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    vec2 q = p / uRadius;
    float r = length(q);
    float halo = exp(-max(r - 1.0, 0.0) * 9.0) * smoothstep(1.55, 1.0, r);
    float side = .45 + .55 * smoothstep(.9, -.9, dot(q, normalize(vec2(1.0, -.5))));
    vec4 c = vec4(vec3(.16, .42, 1.0) * halo * side * .2, halo * .05) * fade();
    float px = 2.0 / (uRes.y * uRadius);
    float cover = smoothstep(1.0 + px, 1.0 - px, r);
    if (cover > 0.0) {
        float d = sqrt(max(1.0 - r * r, 0.0));
        float up = q.y * uTurn.z + d * uTurn.w;
        float z = -q.y * uTurn.w + d * uTurn.z;
        vec3 v = vec3(q.x * uTurn.x - z * uTurn.y, up, q.x * uTurn.y + z * uTurn.x);
        vec2 at = vec2(atan(v.x, v.z) / 6.2831853 + .5, asin(clamp(v.y, -1.0, 1.0)) / 3.1415927 + .5);
        float mask = texture(uLand, at).r;
        float land = smoothstep(.35, .65, mask);
        float inner = texture(uLand, at + vec2(.0022, -.0032)).r;
        vec3 n = vec3(q, d);
        vec3 key = normalize(vec3(-.62, .5, .66));
        float light = max(dot(n, key), 0.0);
        vec3 sea = mix(vec3(.03, .085, .21), vec3(.012, .03, .09), 1.0 - d) * (.55 + .9 * light);
        vec3 soil = mix(vec3(.17, .22, .31), vec3(.58, .66, .74), smoothstep(.0, .95, light));
        soil *= .9 + .2 * smoothstep(-.4, .9, v.y);
        soil += vec3(.2, .28, .34) * clamp(mask - inner, 0.0, 1.0);
        vec3 tone = mix(sea, soil, land);
        tone *= mix(1.0, .72, clamp(inner - mask, 0.0, 1.0));
        vec2 net = abs(fract(vec2(at.x * 12.0, at.y * 6.0)) - .5);
        vec2 thin = fwidth(vec2(at.x * 12.0, at.y * 6.0));
        thin.x = min(thin.x, .1);
        tone += vec3(.18, .3, .6) * .16 * (1.0 - land) * max(smoothstep(.5 - thin.x * 1.4, .5, net.x), smoothstep(.5 - thin.y * 1.4, .5, net.y));
        tone += vec3(.8, .92, 1.0) * pow(max(dot(reflect(-key, n), vec3(0, 0, 1)), 0.0), 26.0) * (1.0 - land) * .4;
        tone += vec3(.2, .4, .72) * .7 * pow(1.0 - d, 2.4) * (.3 + .9 * light);
        c = over(c, tone, cover);
    }
    fragColor = c * uEnter;
}`;

const DESKTOP = `${HEAD}
uniform sampler2D uDesk, uSecret, uClock;

const vec2 SPOT_SIZE = ${vec(SPOT.width * SITE.scale / DESK.width, SPOT.height * SITE.scale / DESK.height)};
const vec2 SPOT_FROM = ${vec((SITE.x + SPOT.x * SITE.scale) / DESK.width, 1 - (SITE.y + (SPOT.y + SPOT.height) * SITE.scale) / DESK.height)};
const vec2 SPOT_PAGE = ${vec(SPOT.width, SPOT.height)};
const vec2 PULSE = ${vec(1017.7 - SPOT.x, SPOT.y + SPOT.height - 667.56)};

vec3 countdown(vec3 under, vec2 at) {
    vec2 local = (at - SPOT_FROM) / SPOT_SIZE;
    vec4 ink = texture(uClock, local, -.6);
    float away = length(local * SPOT_PAGE - PULSE);
    float soft = fwidth(away);
    if (min(local.x, local.y) < 0.0 || max(local.x, local.y) > 1.0) return under;
    under = under * (1.0 - ink.a) + ink.rgb;
    float breath = .5 - .5 * cos(uTime * 2.243995);
    vec3 mint = vec3(.486, .933, .886);
    under = mix(under, vec3(0.0, .949, 1.0), smoothstep(soft, -soft, away - 2.5 - 5.0 * breath) * .1 * breath);
    return mix(under, mint, smoothstep(soft, -soft, away - 2.5) * (.65 + .35 * breath));
}

void main() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    float zoom = max(1.0, 1.66 * uRes.y / (1.16 * uRes.x));
    vec3 o = vec3(0.0, 0.0, 4.8);
    vec3 d = normalize(vec3(p * 1.16 * zoom, -4.8));
    float px = 2.4 * zoom / uRes.y;
    mat2 yaw = spin(.4 + sin(uTime * .24) * .1 + (1.0 - uEnter) * .7);
    mat2 pitch = spin(.1 + sin(uTime * .19) * .02);
    o.yz = pitch * o.yz; d.yz = pitch * d.yz;
    o.xz = yaw * o.xz; d.xz = yaw * d.xz;
    vec4 c = vec4(0.0);

    for (int i = 0; i < 12; i++) {
        float z = -.11 + float(i) * .01;
        vec2 q = (o + d * ((z - o.z) / d.z)).xy;
        float edge = 1.0 - smoothstep(-px, px, slab(q, vec2(1.5, .9), .075));
        c = over(c, mix(vec3(.05, .06, .09), vec3(.34, .4, .5), pow(float(i) / 11.0, 3.0)) * (.7 + .5 * smoothstep(1.5, -1.5, q.x)), edge);
    }
    vec2 q = (o + d * (-o.z / d.z)).xy;
    float face = slab(q, vec2(1.5, .9), .075);
    c = over(c, vec3(.012, .014, .022) + vec3(.3, .4, .5) * smoothstep(.012, .0, abs(face + .006)) * .5, 1.0 - smoothstep(-px, px, face + .004));

    vec2 lens = (o + d * ((.46 - o.z) / d.z)).xy;
    vec2 center = vec2(.1 + sin(uTime * .46) * .96, -.02 + sin(uTime * .31 + 1.0) * .16);
    vec2 span = vec2(.52, .5);
    float finder = slab(lens - center, span, .03);
    float captured = 1.0 - smoothstep(-px, px, finder);

    vec2 home = vec2(.2, .06);
    vec2 size = vec2(.68, .5);
    float inside = 1.0 - smoothstep(-px, px, slab(q, vec2(1.458, .858), .045));
    vec2 at = q / vec2(2.916, 1.716) + .5;
    vec3 desk = countdown(texture(uDesk, at, -.4).rgb, at);
    float shade = smoothstep(.2, -.12, slab(q - home - vec2(.09, -.12), size, .08));
    desk *= 1.0 - shade * .5 * (1.0 - captured);
    desk *= mix(.74, 1.12, captured);
    c = over(c, desk, inside);

    vec2 w = (o + d * ((.27 - o.z) / d.z)).xy - home;
    float body = slab(w, size, .045);
    float solid = 1.0 - smoothstep(-px, px, body);
    vec3 pane = texture(uSecret, w / (size * 2.0) + .5).rgb;
    c = over(c, pane, solid * (1.0 - captured));

    vec2 f = abs(lens - center);
    float line = smoothstep(px * 1.2, 0.0, abs(finder));
    float mark = smoothstep(px * 1.2, 0.0, abs(finder) - .008) * step(span.x - .15, f.x) * step(span.y - .15, f.y);
    c = over(c, vec3(1.0), max(line * .3, mark));
    vec2 rec = lens - center - vec2(-span.x + .085, span.y - .085);
    float blink = .35 + .65 * step(.5, fract(uTime * .7));
    c = over(c, vec3(1.0, .2, .2), smoothstep(.026 + px, .026 - px, length(rec)) * blink);
    fragColor = c * uEnter;
}`;

const PHONE = `${HEAD}
uniform sampler2D uCard, uIdle, uBusy, uDone;
uniform vec3 uTap;

const vec2 CARD = vec2(.9, .538);
const vec2 BODY = vec2(.475, .985);
const vec2 GLASS = vec2(.443, .953);
const vec3 LILAC = vec3(.73, .53, .99);
const vec3 TEAL = vec3(.02, .85, .77);
vec3 phoneAt, cardAt;
mat2 cardTurn, cardRoll, phoneTurn, phoneRoll;

vec3 toCard(vec3 p) {
    p -= cardAt;
    p.xz = cardTurn * p.xz;
    p.xy = cardRoll * p.xy;
    return p;
}

vec3 toPhone(vec3 p) {
    p -= phoneAt;
    p.xz = phoneTurn * p.xz;
    p.xy = phoneRoll * p.xy;
    return p;
}

float plate(vec3 p, vec2 size, float corner, float thick, float soft) {
    vec2 q = vec2(slab(p.xy, size, corner), abs(p.z) - thick) + soft;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - soft;
}

vec2 scene(vec3 p) {
    float card = plate(toCard(p), CARD, .06, .011, .005);
    vec3 q = toPhone(p);
    float phone = plate(q, BODY, .125, .045, .02);
    phone = min(phone, plate(q - vec3(BODY.x, .3, 0.0), vec2(.008, .1), .004, .012, .004));
    return card < phone ? vec2(card, 1.0) : vec2(phone, 2.0);
}

vec3 display(vec2 s) {
    vec2 at = s / (GLASS * 2.0) + .5;
    vec3 wait = texture(uIdle, at, -.6).rgb;
    vec2 heart = s - vec2(0.0, -.052);
    float pulse = fract(uTime / 1.5);
    float radar = smoothstep(.012, 0.0, abs(slab(heart, vec2(.086, .135) * pulse * 1.5, .03))) * (1.0 - pulse);
    wait += vec3(.55) * radar;
    vec3 busy = texture(uBusy, at, -.6).rgb;
    vec2 wheel = s - vec2(0.0, -.426);
    float sweep = fract(atan(wheel.x, wheel.y) / 6.2831853 - uTime * .9);
    busy += TEAL * smoothstep(.009, .004, abs(length(wheel) - .042)) * smoothstep(.2, .5, sweep);
    return mix(mix(wait, busy, smoothstep(.0, .02, uTap.y)), texture(uDone, at, -.6).rgb, smoothstep(.4, .6, uTap.z));
}

void main() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    float zoom = max(1.0, 1.42 * uRes.y / (1.09 * uRes.x));
    vec3 eye = vec3(sin(uTime * .19) * .35, .25 + sin(uTime * .23) * .12, 6.0);
    vec3 aim = vec3(-.13, 0.0, 0.0);
    vec3 front = normalize(aim - eye);
    vec3 right = normalize(cross(front, vec3(0, 1, 0)));
    vec3 up = cross(right, front);
    vec3 d = normalize(front * 6.0 + (right * p.x + up * p.y) * 1.09 * zoom);
    float px = 2.18 * zoom / uRes.y;

    float knock = exp(-uTap.y * 4.0) * smoothstep(0.0, .02, uTap.y);
    phoneAt = vec3(.62, sin(uTime * .7) * .012 - (1.0 - uEnter) * .5, .16 + knock * .03);
    phoneTurn = spin(.24);
    phoneRoll = spin(.045);
    cardAt = vec3(-.4 - uTap.x * .26, -.12 - uTap.x * .1, -.09 - uTap.x * .3);
    cardTurn = spin(.24 - uTap.x * .5);
    cardRoll = spin(-.1 - uTap.x * .1);

    vec4 c = vec4(0.0);
    vec3 wall = eye + d * ((-.7 - eye.z) / d.z) + vec3(-.05, .14, 0.0);
    float dark = min(slab(wall.xy - phoneAt.xy, BODY, .2), slab(cardRoll * (wall.xy - cardAt.xy), CARD, .1));
    c = over(c, vec3(0.0), smoothstep(.3, -.2, dark) * .5 * fade());

    float t = 4.2, closest = 1e3, closestT = 0.0;
    vec2 hit = vec2(1.0);
    for (int i = 0; i < 80; i++) {
        hit = scene(eye + d * t);
        if (hit.x < closest) { closest = hit.x; closestT = t; }
        if (hit.x < .0007 || t > 8.0) break;
        t += hit.x * .92;
    }
    if (closest < px) {
        vec3 at = eye + d * closestT;
        hit = scene(at);
        vec2 e = vec2(1.0, -1.0) * max(px * .9, .001);
        vec3 n = normalize(e.xyy * scene(at + e.xyy).x + e.yyx * scene(at + e.yyx).x + e.yxy * scene(at + e.yxy).x + e.xxx * scene(at + e.xxx).x);
        vec3 bounce = studio(reflect(d, n));
        float rim = pow(1.0 - max(dot(n, -d), 0.0), 4.0);
        float light = max(dot(n, normalize(vec3(-.5, .55, .7))), 0.0);
        vec3 tone;
        if (hit.y < 1.5) {
            vec3 q = toCard(at);
            tone = texture(uCard, q.xy / (CARD * 2.0) + .5, -.6).rgb * (.42 + .8 * light);
            vec3 behind = toPhone(at);
            float gap = max(-behind.z, 0.0);
            float edge = slab(behind.xy + vec2(-.04, .05) * (gap * 2.0 + .3), BODY, .125);
            tone *= 1.0 - .75 * smoothstep(.05 + gap * .6, -.03, edge);
            float reach = slab(behind.xy, BODY, .125);
            float reading = smoothstep(0.0, .04, uTap.y) * (1.0 - uTap.z);
            tone += LILAC * exp(-max(reach, 0.0) * 5.0) * reading * (.26 + .12 * sin(uTime * 7.0));
            tone += bounce * (.05 + .5 * rim);
        } else {
            vec3 q = toPhone(at);
            float lit = slab(q.xy, GLASS, .1);
            if (q.z > .035 && slab(q.xy, BODY - .012, .115) < 0.0) {
                tone = mix(vec3(.004), display(q.xy), smoothstep(px, -px, lit));
                tone *= smoothstep(.015, .015 + px * 2.0, length(q.xy - vec2(0.0, .908)));
                tone += bounce * (.028 + .6 * rim);
                tone += vec3(.8, .85, 1.0) * .028 * smoothstep(.02, -.02, q.x * 1.1 - q.y * .55 + .16);
            } else {
                tone = vec3(.3, .29, .34) * (.25 + .7 * light) + min(bounce, vec3(.55)) * .6;
            }
        }
        c = over(c, tone, smoothstep(px, max(px * .3, .001), closest));
    }
    fragColor = c * uEnter;
}`;

const PLAYER = `${HEAD}
uniform sampler2D uClassic, uGreen, uRed;

const vec2 FRAME = vec2(1.28, .8);

vec3 skin(float index, vec2 at) {
    if (index < .5) return texture(uClassic, at, -.7).rgb;
    if (index < 1.5) return texture(uGreen, at, -.7).rgb;
    return texture(uRed, at, -.7).rgb;
}

void main() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    float zoom = max(1.0, 1.4 * uRes.y / uRes.x);
    float px = 2.0 * zoom / uRes.y;
    float yaw = -.16 + sin(uTime * .22) * .05 - (1.0 - uEnter) * .35;
    float pitch = .05 + sin(uTime * .17) * .02;

    vec3 o = vec3(0.0, 0.0, 6.0);
    vec3 d = normalize(vec3(p * zoom, -6.0));
    o.yz = spin(pitch) * o.yz;
    d.yz = spin(pitch) * d.yz;
    o.xz = spin(yaw) * o.xz;
    d.xz = spin(yaw) * d.xz;

    vec2 below = (o + d * ((-.3 - o.z) / d.z)).xy + vec2(0.0, .1);
    vec4 c = over(vec4(0.0), vec3(0.0), smoothstep(.16, -.2, slab(below, FRAME, .06)) * .55 * fade());

    for (int i = 0; i < 4; i++) {
        vec2 s = (o + d * ((-.018 + float(i) * .006 - o.z) / d.z)).xy;
        float body = slab(s, FRAME, .026);
        vec3 tone = vec3(.16, .17, .2);
        if (i == 3) {
            float turn = uTime / 5.5;
            float index = mod(floor(turn), 3.0);
            float sweep = smoothstep(.8, 1.0, fract(turn));
            float line = (s.x + s.y * .35) / (FRAME.x + FRAME.y * .35) * .5 + .5;
            vec2 at = s / (FRAME * 2.0) + .5;
            tone = mix(skin(index, at), skin(mod(index + 1.0, 3.0), at), smoothstep(px, -px, line - sweep * 1.02 + .01));
            tone = mix(tone, vec3(.34, .36, .42), smoothstep(px * 1.6, 0.0, abs(body + px)) * .7);
        }
        c = over(c, tone, smoothstep(px, 0.0, body));
    }
    fragColor = c * uEnter;
}`;

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
const programs = new Map();
const listeners = [];

function compile(source) {
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]].forEach(([type, text]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    });
    gl.linkProgram(program);
    return { program, places: new Map() };
}

function upload(image, wrap = gl.CLAMP_TO_EDGE) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, wrap === gl.REPEAT ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
}

function sheet(width, height, paint) {
    const page = document.createElement('canvas');
    page.width = width;
    page.height = height;
    paint(page.getContext('2d'), width, height);
    return upload(page);
}

function box(pen, x, y, width, height, corner, fill) {
    pen.fillStyle = fill;
    pen.beginPath();
    pen.roundRect(x, y, width, height, corner);
    pen.fill();
}

function controls(pen, right, middle, colour) {
    pen.strokeStyle = colour;
    pen.lineWidth = 2.5;
    pen.beginPath();
    pen.moveTo(right - 128, middle);
    pen.lineTo(right - 112, middle);
    pen.rect(right - 82, middle - 8, 16, 16);
    pen.moveTo(right - 36, middle - 8);
    pen.lineTo(right - 20, middle + 8);
    pen.moveTo(right - 20, middle - 8);
    pen.lineTo(right - 36, middle + 8);
    pen.stroke();
}

function windowFrame(pen, x, y, width, height, bar, mark) {
    pen.save();
    pen.shadowColor = 'rgba(0,0,0,.55)';
    pen.shadowBlur = 36;
    pen.shadowOffsetY = 14;
    box(pen, x, y, width, height + 40, 9, bar);
    pen.restore();
    controls(pen, x + width, y + 20, mark);
}

function paintDesk(pen, width, height, [portrait, btop, site]) {
    pen.drawImage(portrait, 0, portrait.height * .2, portrait.width, portrait.width * height / width, 0, 0, width, height);
    windowFrame(pen, 60, 54, 740, 417, '#202226', 'rgba(255,255,255,.7)');
    pen.drawImage(btop, 60, 94, 740, 417);
    windowFrame(pen, SITE.x, SITE.y - 40, SITE.width, SITE.height, '#e8e6e1', '#4a4844');
    pen.drawImage(site, SITE.x, SITE.y, SITE.width, SITE.height);
    box(pen, 0, height - 54, width, 54, 0, 'rgba(20,21,25,.92)');
    ['#4d87c7', '#d7a945', '#6da67a', '#c96a5b', '#dedbd4'].forEach((tone, i) => box(pen, width / 2 - 135 + i * 56, height - 44, 34, 34, 7, tone));
}

function write(pen, text, x, y, size, colour) {
    pen.font = `700 ${size}px "Wuzuan Ink"`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillStyle = colour;
    pen.fillText(text, x, y);
}

function paintSecret(pen, width, height) {
    pen.fillStyle = '#f3eee2';
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = '#e4dccb';
    pen.fillRect(0, 0, width, 60);
    controls(pen, width - 8, 30, '#55503f');
    write(pen, '這個視窗', width / 2, height * .43, 104, '#26231c');
    write(pen, '錄不到', width / 2, height * .65, 104, '#26231c');
    pen.strokeStyle = '#c25a43';
    pen.lineWidth = 9;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.moveTo(width / 2 - 168, height * .765);
    pen.bezierCurveTo(width / 2 - 50, height * .738, width / 2 + 70, height * .742, width / 2 + 172, height * .757);
    pen.stroke();
}

const picture = source => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
});
const lettering = text => document.fonts.load('700 84px "Wuzuan Ink"', text);

const stillness = window.matchMedia('(prefers-reduced-motion: reduce)');
const UNITS = [
    { key: 'days', name: '天', middle: 1055.7, label: 1086.63 },
    { key: 'hours', name: '時', middle: 1152.64, label: 1174.92 },
    { key: 'minutes', name: '分', middle: 1239.7, label: 1261.98 },
    { key: 'seconds', name: '秒', middle: 1326.77, label: 1349.05 },
];
const FLIP = 320;
const clock = { page: null, pen: null, shown: {}, turned: {}, birthday: null, settled: false };

function letter(pen, text, x, y, weight, size, colour, align = 'left') {
    pen.font = `${weight} ${size}px "Wuzuan Ink"`;
    pen.textAlign = align;
    pen.textBaseline = 'alphabetic';
    pen.fillStyle = colour;
    pen.fillText(text, x, y);
}

function paintClock(now) {
    const { page, pen, shown, turned, birthday } = clock;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, page.width, page.height);
    pen.setTransform(SPOT.sharpness, 0, 0, SPOT.sharpness, -SPOT.x * SPOT.sharpness, -SPOT.y * SPOT.sharpness);
    letter(pen, birthday ? '今天是我的生日！' : '距離生日還有：', 1029.2, 673.56, 400, 15.2, '#a0a0a0');
    if (birthday) {
        letter(pen, '生日快樂！', 1015.2, 726.56, 700, 27.2, '#7ceee2');
        return;
    }
    UNITS.forEach(({ key, name, middle, label }) => {
        const left = (1 - Math.min((now - turned[key]) / FLIP, 1)) ** 4;
        pen.save();
        pen.globalAlpha = 1 - .7 * left;
        pen.translate(middle, 715.07 + 7 * left);
        pen.scale(1, Math.cos(left * .436));
        letter(pen, shown[key], 0, 10.4, 700, 28.8, '#7ceee2', 'center');
        pen.restore();
        letter(pen, name, label, 725.47, 400, 12.8, '#a0a0a0');
    });
}

function tickClock() {
    const now = Date.now();
    const state = getBirthdayState(now);
    const first = clock.birthday === null;
    if (clock.birthday !== state.isBirthday) clock.settled = false;
    clock.birthday = state.isBirthday;
    UNITS.forEach(({ key }) => {
        const next = key === 'days' ? String(state[key]) : String(state[key]).padStart(2, '0');
        if (clock.shown[key] === next) return;
        clock.shown[key] = next;
        clock.turned[key] = first || stillness.matches ? 0 : now;
        clock.settled = false;
    });
    if (clock.settled) return;
    clock.settled = UNITS.every(({ key }) => now - clock.turned[key] >= FLIP);
    paintClock(now);
    gl.bindTexture(gl.TEXTURE_2D, textures.uClock);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, clock.page);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
}

const textures = {};
const SHEETS = {
    uLand: async () => upload(await picture('/images/works/land.png'), gl.REPEAT),
    uDesk: async () => {
        const parts = await Promise.all(['/images/wuzuan-film.jpg', '/images/other/btop-poster.webp', '/images/works/site.jpg'].map(picture));
        return sheet(DESK.width * DESK.sharpness, DESK.height * DESK.sharpness, pen => {
            pen.scale(DESK.sharpness, DESK.sharpness);
            paintDesk(pen, DESK.width, DESK.height, parts);
        });
    },
    uSecret: async () => {
        await lettering('這個視窗錄不到');
        return sheet(952, 700, paintSecret);
    },
    uClock: async () => {
        await Promise.all(['400', '700'].map(weight => document.fonts.load(`${weight} 28px "Wuzuan Ink"`, '0123456789天時分秒距離生日還有：今是我的！快樂')));
        clock.page = document.createElement('canvas');
        clock.page.width = SPOT.width * SPOT.sharpness;
        clock.page.height = SPOT.height * SPOT.sharpness;
        clock.pen = clock.page.getContext('2d');
        return upload(clock.page);
    },
    uCard: async () => upload(await picture('/images/works/card.jpg')),
    uClassic: async () => upload(await picture('/images/works/player-neonwave.jpg')),
    uGreen: async () => upload(await picture('/images/works/player-spotify.jpg')),
    uRed: async () => upload(await picture('/images/works/player-apple-music.jpg')),
    uIdle: async () => upload(await picture('/images/works/nfc-idle.jpg')),
    uBusy: async () => upload(await picture('/images/works/nfc-busy.jpg')),
    uDone: async () => upload(await picture('/images/works/nfc-done.jpg')),
};
const SCENES = {
    globe: { source: GLOBE, textures: ['uLand'] },
    sound: { source: PLAYER, textures: ['uClassic', 'uGreen', 'uRed'] },
    window: { source: DESKTOP, textures: ['uDesk', 'uSecret', 'uClock'], prepare: tickClock },
    field: { source: PHONE, textures: ['uCard', 'uIdle', 'uBusy', 'uDone'] },
};

if (gl) {
    Object.entries(SHEETS).forEach(async ([key, make]) => {
        textures[key] = await make();
        listeners.forEach(listener => listener());
    });
}

export const available = Boolean(gl);
export const whenReady = listener => listeners.push(listener);

export function render(name, pen, width, height, ratio, values) {
    if (!gl || gl.isContextLost()) return;
    const scene = SCENES[name];
    if (scene.textures.some(key => !textures[key])) return;
    scene.prepare?.();
    if (!programs.has(name)) programs.set(name, compile(scene.source));
    const { program, places } = programs.get(name);
    const wide = Math.round(width * ratio), tall = Math.round(height * ratio);
    if (canvas.width !== wide || canvas.height !== tall) {
        canvas.width = wide;
        canvas.height = tall;
    }
    gl.viewport(0, 0, wide, tall);
    gl.useProgram(program);
    const place = key => {
        if (!places.has(key)) places.set(key, gl.getUniformLocation(program, key));
        return places.get(key);
    };
    scene.textures.forEach((key, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, textures[key]);
        gl.uniform1i(place(key), unit);
    });
    Object.entries({ uRes: [wide, tall], ...values }).forEach(([key, value]) => {
        const list = [].concat(value);
        gl[`uniform${list.length}f`](place(key), ...list);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';
    pen.drawImage(canvas, 0, 0, width, height);
    pen.globalCompositeOperation = 'lighter';
}
