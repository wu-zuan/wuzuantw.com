const SPARKS = 150;
const TRAIL = 24;
const RISE = 1.25;
const LONGEST = 3.6;
const ACROSS = 2048;
const DOWN = 1152;

const vertex = `#version 300 es
precision highp float;
uniform vec4 uShell;
uniform vec4 uHabit;
uniform vec3 uField;
uniform vec3 uFirst, uThen;
out vec3 vTone;

float random(float n) {
    return fract(sin(n * 12.9898 + uHabit.x * 78.233) * 43758.5453);
}

void main() {
    int spark = gl_VertexID / ${TRAIL};
    float back = float(gl_VertexID % ${TRAIL});
    float id = float(spark);
    float age = uShell.w - back * uHabit.w;
    vec2 at = vec2(9.0);
    float light = 0.0;
    float size = 3.6;
    if (uShell.w < 0.0) {
        float climb = 1.0 + (uShell.w - (id * ${TRAIL}.0 + back) * .0018) / ${RISE};
        if (spark < 4 && climb > 0.0) {
            at = vec2(uShell.x + sin(climb * 9.0 + uHabit.x) * .0025, uShell.y * (1.0 - pow(1.0 - climb, 2.2)));
            light = .5 * pow(1.0 - (id * ${TRAIL}.0 + back) / 96.0, 2.0);
            size = 3.0;
        }
        vTone = vec3(1.0, .72, .42) * light;
    } else {
        float life = uHabit.z * (.72 + .28 * random(id + 7.0));
        if (age > 0.0 && age < life) {
            float up = 1.0 - 2.0 * (id + .5) / ${SPARKS}.0;
            float around = id * 2.399963 + uHabit.x;
            vec2 way = vec2(cos(around) * sqrt(1.0 - up * up), up) * (.9 + .16 * random(id));
            at = uShell.xy + way * uShell.z * (1.0 - exp(-age * 2.7));
            at.y -= uHabit.y * age * age;
            float left = 1.0 - age / life;
            light = pow(left, .9) * pow(1.0 - back / ${TRAIL}.0, 1.5) * mix(.12, 1.0, smoothstep(.0, .35, uShell.w));
            size = mix(2.8, 5.0, left) * (1.0 - .45 * back / ${TRAIL}.0);
        }
        vec3 tone = mix(uFirst, uThen, smoothstep(.3, .62, age / uHabit.z));
        vTone = mix(vec3(1.0, .96, .86), tone, smoothstep(.0, .22, age)) * light;
    }
    gl_Position = light > .004 ? vec4((at.x - uField.x) / uField.y * 2.0 - 1.0, at.y / uField.z * 2.0 - 1.0, 0.0, 1.0) : vec4(3.0, 3.0, 0.0, 1.0);
    gl_PointSize = size * 1.15;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 vTone;
out vec4 fragColor;
void main() {
    fragColor = vec4(vTone * smoothstep(1.0, .1, length(gl_PointCoord - .5) * 2.0), 1.0);
}`;

const GOLD = [1, .66, .26];
const TONES = [
    [GOLD, [1, .4, .14]],
    [[.36, 1, .84], [.3, .62, 1]],
    [[1, .36, .3], GOLD],
    [[.7, .5, 1], [1, .5, .72]],
    [[1, .95, .82], [.4, .9, 1]],
];

export function createShow(gl, link, unit) {
    const { program, at } = link(gl, vertex, fragment);
    const picture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ACROSS, DOWN, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return (shells, { middle, width, height }) => {
        const scale = Math.max(width / ACROSS, height / DOWN);
        const field = [middle - ACROSS * scale / 2, ACROSS * scale, DOWN * scale];
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.viewport(0, 0, ACROSS, DOWN);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.enable(gl.BLEND);
        gl.uniform3fv(at('uField'), field);
        shells.forEach(({ x, y, reach, age, seed, fall, life, trail, tones }) => {
            gl.uniform4f(at('uShell'), x, y, reach, age);
            gl.uniform4f(at('uHabit'), seed, fall, life, trail);
            gl.uniform3fv(at('uFirst'), tones[0]);
            gl.uniform3fv(at('uThen'), tones[1]);
            gl.drawArrays(gl.POINTS, 0, SPARKS * TRAIL);
        });
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        return field;
    };
}

export function createShells() {
    const between = (low, high) => low + Math.random() * (high - low);
    let shells = [];
    let next = 0;
    let grandUntil = 0;
    let side = 1;

    function launch(time, { middle, half, low, high }) {
        const willow = Math.random() < .3;
        side = -side;
        shells.push({
            born: time + RISE,
            x: middle + side * half * between(.25, .92),
            y: between(low, high),
            reach: between(.7, 1) * Math.min(.2, half * .55) * (willow ? 1.12 : 1),
            seed: Math.random() * 60,
            fall: willow ? .024 : .011,
            life: willow ? LONGEST : between(1.7, 2.3),
            trail: willow ? .03 : .011,
            tones: willow ? TONES[0] : TONES[Math.floor(Math.random() * TONES.length)],
        });
    }

    return {
        begin(time, wait) {
            next = time + wait;
            grandUntil = next + 14;
        },
        cheer(time) {
            next = Math.min(next, time + .2);
            grandUntil = Math.max(grandUntil, time + 3);
        },
        at(time, sky) {
            if (time >= next) {
                launch(time, sky);
                next = time + (time < grandUntil ? between(.25, .75) : between(2.2, 4.6));
            }
            shells = shells.filter(({ born }) => time - born < LONGEST);
            return shells.map(shell => ({ ...shell, age: time - shell.born }));
        },
        glow: burning => burning.reduce((sum, { age, reach, tones }) => age < 0 ? sum : sum.map((value, i) => value + tones[0][i] * Math.exp(-age * 2.4) * reach * 4), [0, 0, 0]),
    };
}
