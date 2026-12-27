'use client'

import { RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

type SceneId = 'starry' | 'wave' | 'manifold'

interface Splat {
  x: number
  y: number
  z: number
  size: number
  r: number
  g: number
  b: number
  a: number
  phase: number
  group: number
}

const SCENES: Array<{ id: SceneId; label: string; subtitle: string }> = [
  { id: 'starry', label: 'Starry Dome', subtitle: 'Swirling dome splats over layered horizon hills' },
  { id: 'wave', label: 'Breaking Wave', subtitle: 'Rotating sea disc with a looping crest wave' },
  { id: 'manifold', label: 'Latent Manifold', subtitle: 'Sculpted 3D torus and orbital signal splats' },
]

function fract(v: number) {
  return v - Math.floor(v)
}

function hash(n: number) {
  return fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123)
}

function buildStarryScene(): Splat[] {
  const splats: Splat[] = []

  // Swirling sky dome (upper hemisphere)
  for (let i = 0; i < 9500; i++) {
    const u = hash(i * 3 + 1)
    const v = hash(i * 3 + 2)
    const theta = u * Math.PI * 2
    const phi = Math.acos(0.06 + v * 0.94)
    const rDome = 2.05 + (hash(i * 3 + 3) - 0.5) * 0.12
    const x = rDome * Math.sin(phi) * Math.cos(theta)
    const y = rDome * Math.cos(phi) - 0.25
    const z = rDome * Math.sin(phi) * Math.sin(theta)

    const swirl = Math.sin(theta * 3 + phi * 5) * 0.5 + 0.5
    const isStarBand = swirl > 0.76
    splats.push({
      x,
      y,
      z,
      size: isStarBand ? 10 + hash(i + 9) * 10 : 12 + hash(i + 7) * 12,
      r: isStarBand ? 0.52 + swirl * 0.42 : 0.11 + swirl * 0.18,
      g: isStarBand ? 0.72 + swirl * 0.24 : 0.22 + swirl * 0.34,
      b: isStarBand ? 0.98 : 0.56 + swirl * 0.38,
      a: isStarBand ? 0.72 : 0.58,
      phase: theta + phi,
      group: 1,
    })
  }

  // Golden star whorls + crescent glow
  const stars = [
    { cx: -0.75, cy: 0.92, cz: -1.3, rad: 0.28 },
    { cx: 0.55, cy: 1.08, cz: -1.15, rad: 0.24 },
    { cx: 1.15, cy: 0.65, cz: -1.1, rad: 0.22 },
    { cx: -0.1, cy: 0.72, cz: -1.55, rad: 0.32 },
  ]
  stars.forEach((star, idx) => {
    for (let i = 0; i < 320; i++) {
      const a = hash(i * 7 + idx * 91) * Math.PI * 2
      const dist = Math.sqrt(hash(i * 11 + idx * 37)) * star.rad
      const warm = 1 - dist / star.rad
      splats.push({
        x: star.cx + Math.cos(a) * dist,
        y: star.cy + Math.sin(a) * dist,
        z: star.cz + (hash(i + idx) - 0.5) * 0.12,
        size: 9 + warm * 12,
        r: 0.98,
        g: 0.8 + warm * 0.16,
        b: 0.35 + warm * 0.3,
        a: 0.78,
        phase: a,
        group: 2,
      })
    }
  })

  // Rolling hills + village base disc
  for (let i = 0; i < 3200; i++) {
    const a = hash(i * 5 + 17) * Math.PI * 2
    const rad = Math.sqrt(hash(i * 5 + 19)) * 1.95
    const x = Math.cos(a) * rad
    const z = Math.sin(a) * rad
    const ridge = Math.sin(x * 2.2) * 0.16 + Math.cos(z * 2.5) * 0.12
    const y = -0.68 + ridge * (1 - rad * 0.25)
    const isLight = hash(i * 13 + 3) > 0.95 && rad < 1.15
    splats.push({
      x,
      y,
      z,
      size: isLight ? 10 : 12 + hash(i) * 8,
      r: isLight ? 0.99 : 0.08 + hash(i + 2) * 0.1,
      g: isLight ? 0.84 : 0.14 + hash(i + 3) * 0.16,
      b: isLight ? 0.42 : 0.32 + hash(i + 4) * 0.22,
      a: isLight ? 0.9 : 0.72,
      phase: a,
      group: 0,
    })
  }

  return splats
}

function buildWaveScene(): Splat[] {
  const splats: Splat[] = []

  // Rotating ocean disc
  for (let i = 0; i < 6500; i++) {
    const a = hash(i * 3 + 11) * Math.PI * 2
    const rad = Math.sqrt(hash(i * 3 + 13)) * 1.92
    const x = Math.cos(a) * rad
    const z = Math.sin(a) * rad
    const ripple = Math.sin(rad * 6 - a * 2) * 0.08
    const foam = Math.max(0, Math.sin(rad * 5.2 + a)) * 0.45
    splats.push({
      x,
      y: -0.62 + ripple,
      z,
      size: 11 + hash(i + 5) * 9,
      r: 0.11 + foam * 0.65,
      g: 0.3 + foam * 0.55,
      b: 0.62 + foam * 0.32,
      a: 0.72,
      phase: a + rad,
      group: 1,
    })
  }

  // Sculpted cresting wave arc
  for (let i = 0; i < 6200; i++) {
    const u = hash(i * 5 + 31)
    const v = hash(i * 5 + 37)
    const span = (u - 0.5) * 2.5
    const curl = v * Math.PI * 1.15
    const radius = 0.68 + Math.sin(v * Math.PI) * 0.32
    const x = span * 0.95 - Math.cos(curl) * 0.25
    const y = -0.58 + Math.sin(curl) * radius * 1.45
    const z = -0.15 + Math.cos(curl) * 0.68 + (hash(i + 41) - 0.5) * 0.36
    const crest = Math.pow(v, 1.8)
    splats.push({
      x,
      y,
      z,
      size: crest > 0.78 ? 8 + hash(i) * 9 : 11 + hash(i + 3) * 10,
      r: 0.14 + crest * 0.78,
      g: 0.36 + crest * 0.56,
      b: 0.68 + crest * 0.3,
      a: 0.76,
      phase: u * Math.PI * 2 + v * 3,
      group: 2,
    })
  }

  // Distant peak + mist backdrop
  for (let i = 0; i < 1600; i++) {
    const u = hash(i * 7 + 5)
    const v = hash(i * 7 + 9)
    const x = (u - 0.5) * 1.3
    const y = -0.62 + (1 - Math.abs(u - 0.5) * 2) * 0.62 * v
    const z = -1.25 + (hash(i + 2) - 0.5) * 0.25
    const snow = y > -0.2
    splats.push({
      x,
      y,
      z,
      size: 11,
      r: snow ? 0.85 : 0.22,
      g: snow ? 0.9 : 0.3,
      b: snow ? 0.98 : 0.54,
      a: 0.74,
      phase: u * 4,
      group: 0,
    })
  }

  return splats
}

function buildManifoldScene(): Splat[] {
  const splats: Splat[] = []

  // Sculpted double-torus latent manifold
  for (let i = 0; i < 9500; i++) {
    const u = hash(i * 3 + 5) * Math.PI * 2
    const v = hash(i * 3 + 7) * Math.PI * 2
    const major = 1.18 + Math.sin(u * 3) * 0.12
    const minor = 0.36 + Math.cos(v * 2) * 0.06
    const x = (major + minor * Math.cos(v)) * Math.cos(u)
    const y = minor * Math.sin(v) + Math.sin(u * 2) * 0.22
    const z = (major + minor * Math.cos(v)) * Math.sin(u)

    const band = Math.sin(u * 4 + v * 2) * 0.5 + 0.5
    splats.push({
      x,
      y,
      z,
      size: 9 + band * 8,
      r: 0.36 + band * 0.38,
      g: 0.56 + (1 - band) * 0.36,
      b: 0.96,
      a: 0.7,
      phase: u + v,
      group: 1,
    })
  }

  // Inner core sphere + orbital signal nodes
  for (let i = 0; i < 3600; i++) {
    const u = hash(i * 5 + 13)
    const v = hash(i * 5 + 17)
    const theta = u * Math.PI * 2
    const phi = Math.acos(2 * v - 1)
    const rad = 0.44 + (hash(i + 3) - 0.5) * 0.12
    const x = rad * Math.sin(phi) * Math.cos(theta)
    const y = rad * Math.cos(phi)
    const z = rad * Math.sin(phi) * Math.sin(theta)
    const pulse = Math.sin(theta * 3 + phi * 2) * 0.5 + 0.5
    splats.push({
      x,
      y,
      z,
      size: 10 + pulse * 8,
      r: 0.65 + pulse * 0.3,
      g: 0.85,
      b: 0.98,
      a: 0.78,
      phase: theta,
      group: 2,
    })
  }

  return splats
}

function createScene(id: SceneId): Splat[] {
  if (id === 'wave') return buildWaveScene()
  if (id === 'manifold') return buildManifoldScene()
  return buildStarryScene()
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in float a_size;
layout(location = 2) in vec4 a_color;

uniform mat4 u_mvp;
uniform float u_scale;

out vec4 v_color;

void main() {
  vec4 clip = u_mvp * vec4(a_pos, 1.0);
  gl_Position = clip;
  float depth = max(clip.w, 0.35);
  gl_PointSize = clamp((a_size * u_scale) / depth, 1.5, 42.0);
  v_color = a_color;
}
`

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
in vec4 v_color;
out vec4 outColor;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float distSq = dot(centered, centered);
  if (distSq > 0.25) discard;
  float falloff = exp(-distSq * 11.5);
  outColor = vec4(v_color.rgb, v_color.a * falloff);
}
`

function compileProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = gl.createShader(gl.VERTEX_SHADER)
  const fs = gl.createShader(gl.FRAGMENT_SHADER)
  if (!vs || !fs) return null
  gl.shaderSource(vs, VERTEX_SHADER)
  gl.compileShader(vs)
  gl.shaderSource(fs, FRAGMENT_SHADER)
  gl.compileShader(fs)

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

export function SplatDiorama() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [sceneId, setSceneId] = useState<SceneId>('starry')
  const { reduceMotion } = useInteractionPreferences()
  const splats = useMemo(() => createScene(sceneId), [sceneId])
  const splatCount = splats.length

  const rotationRef = useRef({ yaw: 0.25, pitch: 0.22, targetYaw: 0.25, targetPitch: 0.22, dragging: false, lastX: 0, lastY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const count = splats.length

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
    const ctx2d = gl ? null : canvas.getContext('2d')
    if (!gl && !ctx2d) return

    let width = 0
    let height = 0
    let inView = false
    let frame: number | undefined

    const depths = new Float32Array(count)
    const bucketCounts = new Uint32Array(256)
    const bucketOffsets = new Uint32Array(256)
    const sortedIndices = new Uint32Array(count)
    const packed = new Float32Array(count * 8)
    const ordered = new Float32Array(count * 8)
    let dpr = 1

    let program: WebGLProgram | null = null
    let vao: WebGLVertexArrayObject | null = null
    let vbo: WebGLBuffer | null = null
    let uMvp: WebGLUniformLocation | null = null
    let uScale: WebGLUniformLocation | null = null

    if (gl) {
      program = compileProgram(gl)
      if (!program) return
      vao = gl.createVertexArray()
      vbo = gl.createBuffer()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
      gl.bufferData(gl.ARRAY_BUFFER, packed.byteLength, gl.DYNAMIC_DRAW)

      const stride = 8 * 4
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0)
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, stride, 3 * 4)
      gl.enableVertexAttribArray(2)
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 4 * 4)
      gl.bindVertexArray(null)

      uMvp = gl.getUniformLocation(program, 'u_mvp')
      uScale = gl.getUniformLocation(program, 'u_scale')
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      gl.disable(gl.DEPTH_TEST)
    }

    function measure() {
      const rect = canvas!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      if (gl) gl.viewport(0, 0, canvas!.width, canvas!.height)
      if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderFrame(performance.now())
    }

    function renderFrame(nowMs: number) {
      if (!width || !height) return
      const paused = reduceMotion || media.matches
      const time = paused ? 0 : nowMs * 0.001
      const rot = rotationRef.current
      if (!rot.dragging && !paused) {
        rot.targetYaw += 0.0028
      }
      rot.yaw += (rot.targetYaw - rot.yaw) * 0.12
      rot.pitch += (rot.targetPitch - rot.pitch) * 0.12

      const cy = Math.cos(rot.yaw)
      const sy = Math.sin(rot.yaw)
      const cx = Math.cos(rot.pitch)
      const sx = Math.sin(rot.pitch)
      const camZ = 4.25

      let minZ = Infinity
      let maxZ = -Infinity

      for (let i = 0; i < count; i++) {
        const s = splats[i]
        let x = s.x
        let y = s.y
        let z = s.z

        if (!paused) {
          if (sceneId === 'starry' && s.group === 1) {
            const swirlAngle = Math.sin(time * 0.55 + s.phase) * 0.055
            const ca = Math.cos(swirlAngle)
            const sa = Math.sin(swirlAngle)
            const nx = x * ca - z * sa
            const nz = x * sa + z * ca
            x = nx
            z = nz
          } else if (sceneId === 'wave' && s.group === 2) {
            const cycle = Math.sin(time * 0.72 + s.phase * 0.3)
            y += cycle * 0.09
            z += Math.cos(time * 0.72 + s.phase * 0.3) * 0.07
          } else if (sceneId === 'manifold' && s.group === 1) {
            y += Math.sin(time * 1.1 + s.phase) * 0.045
          }
        }

        const rz1 = x * sy + z * cy
        const rz = y * sx + rz1 * cx + camZ

        depths[i] = rz
        if (rz < minZ) minZ = rz
        if (rz > maxZ) maxZ = rz

        const base = i * 8
        packed[base] = x
        packed[base + 1] = y
        packed[base + 2] = z
        packed[base + 3] = s.size
        packed[base + 4] = s.r
        packed[base + 5] = s.g
        packed[base + 6] = s.b
        packed[base + 7] = s.a
      }

      // 256-bucket back-to-front counting sort
      bucketCounts.fill(0)
      const invSpan = maxZ > minZ ? 255 / (maxZ - minZ) : 0
      for (let i = 0; i < count; i++) {
        const bucket = Math.max(0, Math.min(255, ((maxZ - depths[i]) * invSpan) | 0))
        bucketCounts[bucket] += 1
      }
      let offset = 0
      for (let b = 0; b < 256; b++) {
        bucketOffsets[b] = offset
        offset += bucketCounts[b]
      }
      for (let i = 0; i < count; i++) {
        const bucket = Math.max(0, Math.min(255, ((maxZ - depths[i]) * invSpan) | 0))
        sortedIndices[bucketOffsets[bucket]++] = i
      }

      if (gl && program && vao && vbo) {
        for (let i = 0; i < count; i++) {
          const src = sortedIndices[i] * 8
          const dst = i * 8
          ordered[dst] = packed[src]
          ordered[dst + 1] = packed[src + 1]
          ordered[dst + 2] = packed[src + 2]
          ordered[dst + 3] = packed[src + 3]
          ordered[dst + 4] = packed[src + 4]
          ordered[dst + 5] = packed[src + 5]
          ordered[dst + 6] = packed[src + 6]
          ordered[dst + 7] = packed[src + 7]
        }

        const aspect = width / Math.max(1, height)
        const fov = 0.85
        const f = 1 / Math.tan(fov / 2)
        const near = 0.2
        const far = 20
        const nf = 1 / (near - far)
        const a = (far + near) * nf
        const b = 2 * far * near * nf

        // Column-major Projection * Translate(0, 0, -camZ) * RotateX(pitch) * RotateY(yaw)
        const mvp = new Float32Array([
          (f / aspect) * cy,
          -f * sy * sx,
          -a * sy * cx,
          sy * cx,

          0,
          f * cx,
          -a * sx,
          sx,

          -(f / aspect) * sy,
          -f * cy * sx,
          -a * cy * cx,
          cy * cx,

          0,
          0,
          -a * camZ + b,
          camZ,
        ])

        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(program)
        gl.uniformMatrix4fv(uMvp, false, mvp)
        gl.uniform1f(uScale, Math.min(width, height) * dpr * 0.0085)
        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ordered)
        gl.drawArrays(gl.POINTS, 0, count)
        gl.bindVertexArray(null)
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, width, height)
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        const focal = Math.min(width, height) * 0.72
        for (let i = 0; i < count; i += 2) {
          const idx = sortedIndices[i]
          const base = idx * 8
          const x = packed[base]
          const y = packed[base + 1]
          const z = packed[base + 2]
          const rx = x * cy - z * sy
          const rz1 = x * sy + z * cy
          const ry = y * cx - rz1 * sx
          const rz = y * sx + rz1 * cx + camZ
          if (rz <= 0.3) continue
          const sxPos = width * 0.5 + (rx / rz) * focal
          const syPos = height * 0.5 - (ry / rz) * focal
          const rPix = Math.max(1, (packed[base + 3] * 0.3) / rz)
          ctx2d.fillStyle = `rgba(${(packed[base + 4] * 255) | 0}, ${(packed[base + 5] * 255) | 0}, ${(packed[base + 6] * 255) | 0}, ${packed[base + 7] * 0.7})`
          ctx2d.beginPath()
          ctx2d.arc(sxPos, syPos, rPix, 0, Math.PI * 2)
          ctx2d.fill()
        }
      }
    }

    function loop(now: number) {
      renderFrame(now)
      if (!reduceMotion && !media.matches && inView && !document.hidden) {
        frame = requestAnimationFrame(loop)
      } else {
        frame = undefined
      }
    }

    function sync() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      if (reduceMotion || media.matches || !inView || document.hidden) {
        renderFrame(performance.now())
        return
      }
      frame = requestAnimationFrame(loop)
    }

    const resizeObserver = new ResizeObserver(measure)
    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })

    measure()
    resizeObserver.observe(canvas)
    viewObserver.observe(canvas)
    media.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      media.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      if (gl) {
        if (vbo) gl.deleteBuffer(vbo)
        if (vao) gl.deleteVertexArray(vao)
        if (program) gl.deleteProgram(program)
      }
    }
  }, [reduceMotion, sceneId, splats])

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    rotationRef.current.dragging = true
    rotationRef.current.lastX = event.clientX
    rotationRef.current.lastY = event.clientY
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const rot = rotationRef.current
    if (!rot.dragging) return
    const dx = event.clientX - rot.lastX
    const dy = event.clientY - rot.lastY
    rot.lastX = event.clientX
    rot.lastY = event.clientY
    rot.targetYaw += dx * 0.0085
    rot.targetPitch = Math.max(-0.65, Math.min(0.85, rot.targetPitch + dy * 0.0065))
  }

  function onPointerUp(event: PointerEvent<HTMLCanvasElement>) {
    rotationRef.current.dragging = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    const rot = rotationRef.current
    if (event.key === 'ArrowLeft') { event.preventDefault(); rot.targetYaw -= 0.16 }
    if (event.key === 'ArrowRight') { event.preventDefault(); rot.targetYaw += 0.16 }
    if (event.key === 'ArrowUp') { event.preventDefault(); rot.targetPitch = Math.min(0.85, rot.targetPitch + 0.1) }
    if (event.key === 'ArrowDown') { event.preventDefault(); rot.targetPitch = Math.max(-0.65, rot.targetPitch - 0.1) }
  }

  function resetCamera() {
    rotationRef.current.targetYaw = 0.25
    rotationRef.current.targetPitch = 0.22
  }

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0]

  return (
    <div className="splat-shell">
      <div className="splat-toolbar">
        <div className="filters" role="tablist" aria-label="Choose a 3D splat sculpture">
          {SCENES.map((scene) => {
            const active = scene.id === sceneId
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="filter"
                onClick={() => setSceneId(scene.id)}
              >
                {active && <span className="filter-pill" aria-hidden="true" />}
                <span className="filter-label">{scene.label}</span>
              </button>
            )
          })}
        </div>
        <div className="splat-meta">
          <span>{splatCount.toLocaleString()} code-sculpted splats</span>
          <button type="button" className="icon-button" aria-label="Reset 3D camera" title="Reset camera" onClick={resetCamera}>
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="splat-stage">
        <canvas
          ref={canvasRef}
          className="splat-canvas"
          tabIndex={0}
          role="img"
          aria-label={`Interactive 3D splat diorama: ${activeScene.label}. Drag or use arrow keys to orbit.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        />
        <div className="splat-hud" aria-hidden="true">
          <span>{activeScene.subtitle}</span>
          <span>Drag or use arrow keys to orbit</span>
        </div>
      </div>
    </div>
  )
}
