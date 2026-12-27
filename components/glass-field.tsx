'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences, type ElementMode } from './interaction-preferences'

interface ElementColors {
  pri: [number, number, number]
  sec: [number, number, number]
  deep: [number, number, number]
  hot: [number, number, number]
}

const ELEMENT_PALETTES: Record<ElementMode, ElementColors> = {
  arcane: {
    pri: [0.46, 0.52, 0.98],
    sec: [0.64, 0.78, 1.0],
    deep: [0.16, 0.2, 0.54],
    hot: [0.9, 0.95, 1.0],
  },
  thunder: {
    pri: [0.18, 0.78, 0.98],
    sec: [1.0, 0.84, 0.36],
    deep: [0.06, 0.26, 0.52],
    hot: [0.94, 0.99, 1.0],
  },
  solar: {
    pri: [0.98, 0.42, 0.48],
    sec: [1.0, 0.74, 0.3],
    deep: [0.44, 0.11, 0.24],
    hot: [1.0, 0.95, 0.86],
  },
}

const VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Adapted from finktheartist/aura-clash-ui GlassFieldGL:
// 3 flowing luminous energy silk ribbons + diagonal shockwave slash on element change
// + DOM-synced prismatic glass bevel refraction around hero/project/contact panels.
const FS = `#version 300 es
precision highp float;

in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uDark;
uniform vec3 uPri;
uniform vec3 uSec;
uniform vec3 uDeep;
uniform vec3 uHot;
uniform float uWaveU;
uniform vec3 uPrevPri;
uniform vec3 uPrevSec;
uniform vec3 uPrevDeep;
uniform int uPillCount;
uniform vec4 uPills[12];
uniform vec4 uPillMeta[12];

out vec4 outColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);

float fbm2(vec2 p) {
  float f = 0.64 * (snoise(p) * 0.5 + 0.5);
  p = ROT * p * 2.02 + vec2(13.1, 7.7);
  f += 0.36 * (snoise(p) * 0.5 + 0.5);
  return f;
}

float sdRR(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec4 evalKiStreams(vec2 uv, float t, vec3 pri, vec3 sec, vec3 deep) {
  vec2 p = vec2(uv.x * 1.45 - 0.22, uv.y * 1.15 - 0.08);
  float warpA = snoise(vec2(p.x * 1.35 - t * 0.16, p.y * 1.55 + t * 0.11));
  float warpB = fbm2(vec2(p.x * 2.4 - t * 0.28 + warpA * 0.45, p.y * 2.1 + t * 0.19));

  float y1 = 0.72 - p.x * 0.46 + 0.13 * sin(p.x * 3.6 - t * 0.45) + (warpA * 0.09);
  float d1 = abs(p.y - y1);
  float w1 = 0.055 + 0.045 * warpB;
  float s1Body = exp(-pow(d1 / max(0.015, w1), 1.65));
  float s1Silk = pow(clamp(1.0 - abs(sin((p.y - y1) * 44.0 + warpB * 4.5 - t * 1.6)), 0.0, 1.0), 3.2) * s1Body;

  float y2 = 0.34 + p.x * 0.26 + 0.11 * cos(p.x * 4.2 + t * 0.38) - (warpA * 0.08);
  float d2 = abs(p.y - y2);
  float w2 = 0.044 + 0.036 * (1.0 - warpB);
  float s2Body = exp(-pow(d2 / max(0.015, w2), 1.75));
  float s2Silk = pow(clamp(1.0 - abs(sin((p.y - y2) * 52.0 - warpB * 3.8 + t * 1.9)), 0.0, 1.0), 3.5) * s2Body;

  float y3 = 0.88 - p.x * 0.20 + 0.08 * sin(p.x * 5.0 - t * 0.52 + 1.4) + (warpB - 0.5) * 0.09;
  float d3 = abs(p.y - y3);
  float w3 = 0.038 + 0.028 * warpB;
  float s3Body = exp(-pow(d3 / max(0.014, w3), 1.8));
  float s3Silk = pow(clamp(1.0 - abs(sin((p.y - y3) * 58.0 + warpA * 4.2 - t * 2.1)), 0.0, 1.0), 3.6) * s3Body;

  vec3 c1 = mix(deep, pri, smoothstep(0.10, 0.72, s1Body)) + sec * (s1Silk * 0.72) + uHot * (s1Silk * s1Silk * 0.85);
  vec3 c2 = mix(pri, sec, smoothstep(0.15, 0.80, s2Body)) + uHot * (s2Silk * 0.92);
  vec3 c3 = mix(sec, pri, 0.55) * (0.75 + 0.45 * warpB) + uHot * (s3Silk * 0.80);

  vec3 col = c1 * (s1Body * 0.58 + s1Silk * 0.52)
           + c2 * (s2Body * 0.44 + s2Silk * 0.48)
           + c3 * (s3Body * 0.34 + s3Silk * 0.38);
  float density = clamp(s1Body * 0.58 + s2Body * 0.44 + s3Body * 0.32 + (s1Silk + s2Silk + s3Silk) * 0.42, 0.0, 1.0);
  return vec4(col, density);
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float t = uTime;

  bool waveActive = (uWaveU >= 0.0 && uWaveU <= 1.0);
  float diag = uv.x * 0.78 + uv.y * 0.42;
  float waveDelta = -10.0;
  float waveEnv = 0.0;
  vec3 curPri = uPri;
  vec3 curSec = uSec;
  vec3 curDeep = uDeep;

  if (waveActive) {
    float ripple = snoise(vec2(uv.y * 5.6 - uWaveU * 3.8, uv.x * 3.4 + t * 1.4)) * 0.032;
    float waveFront = mix(-0.18, 1.38, uWaveU) + ripple;
    waveDelta = diag - waveFront;
    waveEnv = sin(clamp(uWaveU, 0.0, 1.0) * 3.14159265);
    float side = smoothstep(-0.025, 0.025, waveDelta);
    curPri = mix(uPri, uPrevPri, side);
    curSec = mix(uSec, uPrevSec, side);
    curDeep = mix(uDeep, uPrevDeep, side);
  }

  vec4 stream = evalKiStreams(uv, t, curPri, curSec, curDeep);
  float baseStrength = mix(0.16, 0.34, uDark);
  vec3 paperTint = mix(curPri, curSec, 0.45);
  vec3 scRgb = uDark > 0.5 ? (stream.rgb * baseStrength) : (paperTint * 0.85);
  float scA = uDark > 0.5
    ? clamp(stream.a * 0.44, 0.0, 0.66)
    : clamp(smoothstep(0.28, 0.92, stream.a) * 0.12, 0.0, 0.14);

  // Diagonal shockwave slash across viewport on element switch
  if (waveActive && waveEnv > 0.01) {
    float wakeN = fbm2(vec2(uv.x * 11.5 - uWaveU * 9.0, uv.y * 11.5 + t * 2.8));
    float leadCore = exp(-pow(waveDelta / 0.0045, 2.0)) * waveEnv;
    float midBlade = exp(-pow((waveDelta + 0.012) / 0.018, 2.0)) * waveEnv;
    float backDist = max(0.0, -waveDelta);
    float wakeBand = (1.0 - smoothstep(0.0, 0.14, backDist)) * (1.0 - smoothstep(-0.006, 0.010, waveDelta)) * (0.35 + 0.65 * wakeN) * waveEnv;
    vec3 slashCol = mix(uSec, uHot, 0.72) * (leadCore * mix(1.05, 1.5, uDark))
                  + mix(uPri, uSec, 0.55) * (midBlade * mix(0.85, 1.4, uDark))
                  + mix(uDeep, uPri, wakeN) * (wakeBand * 0.58);
    float slashA = clamp(leadCore * 0.92 + midBlade * 0.72 + wakeBand * 0.42, 0.0, 0.88);
    scRgb = mix(scRgb, slashCol, clamp(slashA * mix(0.55, 0.9, uDark), 0.0, 0.9));
    scA = max(scA, slashA * mix(0.45, 0.88, uDark));
  }

  // DOM-synced Prismatic Glass Bevel Refraction around visible cards
  for (int i = 0; i < 12; i++) {
    if (i >= uPillCount) break;
    vec4 box = uPills[i];
    vec4 meta = uPillMeta[i];
    float d = sdRR(px - box.xy, box.zw, meta.x);
    float rimGlow = exp(-abs(d) * 0.085) * (0.32 + 0.55 * meta.y);
    if (rimGlow > 0.005) {
      float angle = atan(px.y - box.y, px.x - box.x);
      float prism = 0.5 + 0.5 * sin(angle * 2.0 + t * 1.4);
      vec3 bevelCol = mix(curPri, curSec, prism);
      scRgb += bevelCol * rimGlow * mix(0.18, 0.42, uDark);
      scA = max(scA, rimGlow * mix(0.18, 0.36, uDark));
    }
  }

  outColor = vec4(scRgb * scA, scA);
}`;

function compile(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = gl.createShader(gl.VERTEX_SHADER)
  const fs = gl.createShader(gl.FRAGMENT_SHADER)
  if (!vs || !fs) return null
  gl.shaderSource(vs, VS)
  gl.compileShader(vs)
  gl.shaderSource(fs, FS)
  gl.compileShader(fs)
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

export function GlassField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { reduceMotion, element } = useInteractionPreferences()
  const waveRef = useRef<{ active: boolean; start: number; prev: ElementMode }>({ active: false, start: 0, prev: 'arcane' })
  const elementRef = useRef<ElementMode>(element)

  useEffect(() => {
    elementRef.current = element
  }, [element])

  useEffect(() => {
    function onWave(e: Event) {
      const detail = (e as CustomEvent<{ prev?: ElementMode }>).detail
      waveRef.current = { active: true, start: performance.now(), prev: detail?.prev ?? 'arcane' }
    }
    window.addEventListener('portfolio:element-wave', onWave)
    return () => window.removeEventListener('portfolio:element-wave', onWave)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reduceMotion) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return

    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) return

    const program = compile(gl)
    if (!program) return

    const vao = gl.createVertexArray()
    const vbo = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)

    const uRes = gl.getUniformLocation(program, 'uRes')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uDark = gl.getUniformLocation(program, 'uDark')
    const uPri = gl.getUniformLocation(program, 'uPri')
    const uSec = gl.getUniformLocation(program, 'uSec')
    const uDeep = gl.getUniformLocation(program, 'uDeep')
    const uHot = gl.getUniformLocation(program, 'uHot')
    const uWaveU = gl.getUniformLocation(program, 'uWaveU')
    const uPrevPri = gl.getUniformLocation(program, 'uPrevPri')
    const uPrevSec = gl.getUniformLocation(program, 'uPrevSec')
    const uPrevDeep = gl.getUniformLocation(program, 'uPrevDeep')
    const uPillCount = gl.getUniformLocation(program, 'uPillCount')
    const uPills = gl.getUniformLocation(program, 'uPills')
    const uPillMeta = gl.getUniformLocation(program, 'uPillMeta')

    let width = 0
    let height = 0
    let frame: number | undefined
    const pillData = new Float32Array(12 * 4)
    const metaData = new Float32Array(12 * 4)

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35)
      canvas!.width = Math.max(1, Math.round(width * dpr))
      canvas!.height = Math.max(1, Math.round(height * dpr))
      gl!.viewport(0, 0, canvas!.width, canvas!.height)
    }

    function tick(now: number) {
      if (document.hidden || reduceMotion || media.matches) {
        frame = undefined
        return
      }

      const isDark = document.documentElement.classList.contains('dark') ? 1 : 0
      const pal = ELEMENT_PALETTES[elementRef.current]
      const wave = waveRef.current
      let waveU = -1
      if (wave.active) {
        waveU = (now - wave.start) / 680
        if (waveU >= 1) {
          wave.active = false
          waveU = -1
        }
      }
      const prevPal = ELEMENT_PALETTES[wave.prev]

      // Collect visible glass-bevel targets in viewport
      const targets = document.querySelectorAll<HTMLElement>('.parallax-card-slot, .contact-panel, .skill-board, .splat-stage')
      let count = 0
      for (let i = 0; i < targets.length && count < 12; i++) {
        const el = targets[i]
        const rect = el.getBoundingClientRect()
        if (rect.bottom < -60 || rect.top > height + 60 || rect.width < 10) continue
        const base = count * 4
        pillData[base] = rect.left + rect.width * 0.5
        pillData[base + 1] = rect.top + rect.height * 0.5
        pillData[base + 2] = rect.width * 0.5
        pillData[base + 3] = rect.height * 0.5
        metaData[base] = 18
        metaData[base + 1] = el.dataset.tilting === 'on' ? 1.0 : 0.35
        metaData[base + 2] = 1
        metaData[base + 3] = 0
        count++
      }

      gl!.clearColor(0, 0, 0, 0)
      gl!.clear(gl!.COLOR_BUFFER_BIT)
      gl!.useProgram(program)
      gl!.uniform2f(uRes, width, height)
      gl!.uniform1f(uTime, now * 0.001)
      gl!.uniform1f(uDark, isDark)
      gl!.uniform3fv(uPri, pal.pri)
      gl!.uniform3fv(uSec, pal.sec)
      gl!.uniform3fv(uDeep, pal.deep)
      gl!.uniform3fv(uHot, pal.hot)
      gl!.uniform1f(uWaveU, waveU)
      gl!.uniform3fv(uPrevPri, prevPal.pri)
      gl!.uniform3fv(uPrevSec, prevPal.sec)
      gl!.uniform3fv(uPrevDeep, prevPal.deep)
      gl!.uniform1i(uPillCount, count)
      gl!.uniform4fv(uPills, pillData)
      gl!.uniform4fv(uPillMeta, metaData)

      gl!.bindVertexArray(vao)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
      gl!.bindVertexArray(null)

      frame = requestAnimationFrame(tick)
    }

    function sync() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      if (!document.hidden && !reduceMotion && !media.matches) {
        frame = requestAnimationFrame(tick)
      }
    }

    resize()
    sync()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', sync)
    media.addEventListener('change', sync)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      media.removeEventListener('change', sync)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className="glass-field-canvas" aria-hidden="true" />
}
