'use client'

import { useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Project } from '@/lib/content'
import { getReelConfig } from '@/lib/project-reel-scenes'
import { useInteractionPreferences } from './interaction-preferences'

export type ReelVariant = 'thumb' | 'card' | 'hero' | 'player'

interface ProjectAnimatedVideoProps {
  project: Project
  variant: ReelVariant
  noMotion?: boolean
  className?: string
}

const LOOP_SECONDS = 10

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_tex;
uniform vec2 u_resolution;
uniform vec2 u_imageSize;
uniform vec2 u_pointer;
uniform float u_progress;
uniform float u_time;
uniform float u_refraction;
uniform float u_beamStrength;
uniform vec3 u_accent;
uniform vec3 u_accentAlt;

vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
  float ca = res.x / max(1.0, res.y);
  float ia = img.x / max(1.0, img.y);
  vec2 scale = ca > ia ? vec2(1.0, ia / ca) : vec2(ca / ia, 1.0);
  return (uv - 0.5) * scale + 0.5;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float angle = u_progress * 6.28318530718;

  // Periodic multi-harmonic cinema dolly & orbital sway (zero loop seam)
  float dolly = 1.085 + 0.065 * (0.5 - 0.5 * cos(angle)) + 0.015 * sin(angle * 2.0);
  vec2 sway = vec2(sin(angle) * 0.024, cos(angle) * 0.014) + u_pointer * 0.018;

  vec2 baseUv = coverUv(v_uv, u_resolution, u_imageSize);
  vec2 camUv = (baseUv - 0.5) / dolly + 0.5 + sway;

  // First texture tap estimates luminance depth relief
  vec3 baseTap = texture(u_tex, clamp(camUv, 0.004, 0.996)).rgb;
  float luma = dot(baseTap, vec3(0.299, 0.587, 0.114));

  // Depth-weighted parallax offset + subtle optical liquid ripple on highlights
  vec2 rippleDir = vec2(sin(angle * 2.0 + baseUv.y * 5.0), cos(angle + baseUv.x * 4.0));
  vec2 depthOffset = (sway * 0.45 + rippleDir * 0.004) * (luma * u_refraction * 40.0);
  vec2 finalUv = clamp(camUv + depthOffset, 0.004, 0.996);

  // Subtle anamorphic chromatic dispersion at outer frame corners
  float edge = smoothstep(0.18, 0.78, length(v_uv - 0.5));
  float chromaShift = edge * 0.0022;
  float r = texture(u_tex, clamp(finalUv + vec2(chromaShift, 0.0), 0.004, 0.996)).r;
  float g = texture(u_tex, finalUv).g;
  float b = texture(u_tex, clamp(finalUv - vec2(chromaShift, 0.0), 0.004, 0.996)).b;
  vec3 col = vec3(r, g, b);

  // Travelling volumetric key-light / caustic sweep across metallic & crystal edges
  float diag = (v_uv.x * 1.15 - v_uv.y * 0.55);
  float sweepPhase = fract(u_progress * 1.0 - diag * 0.65);
  float sweepBand = smoothstep(0.24, 0.5, sweepPhase) * (1.0 - smoothstep(0.5, 0.76, sweepPhase));
  float specMask = pow(clamp(luma * 1.2, 0.0, 1.0), 1.45);
  vec3 tintBeam = mix(u_accent, u_accentAlt, 0.5 + 0.5 * sin(angle + v_uv.x * 3.0));
  col += tintBeam * sweepBand * (0.14 + specMask * 0.86) * u_beamStrength;

  // Ambient studio rim-light breathing
  float rim = smoothstep(0.85, 0.15, length(v_uv - vec2(0.5 + sin(angle) * 0.2, 0.45 + cos(angle) * 0.15)));
  col += tintBeam * rim * 0.045;

  // Organic 35mm cinema grain (keeps texture alive every frame)
  float grain = (hash12(gl_FragCoord.xy + fract(u_time * 37.0) * 197.0) - 0.5) * 0.026;
  col += grain;

  // Soft optical edge vignette
  float vignette = 1.0 - smoothstep(0.45, 0.95, length(v_uv - 0.5)) * 0.28;
  col *= vignette;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl: WebGL2RenderingContext) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
  if (!vs || !fs) return null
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

function formatTimecode(progress: number) {
  const sec = Math.min(LOOP_SECONDS, Math.floor(progress * LOOP_SECONDS))
  return `00:${String(sec).padStart(2, '0')} / 00:${LOOP_SECONDS}`
}

export function ProjectAnimatedVideo({ project, variant, noMotion: propNoMotion, className }: ProjectAnimatedVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0.14)
  const pointerRef = useRef<[number, number]>([0, 0])
  const lastUiSyncRef = useRef(0)
  const drawFrameRef = useRef<((progress: number) => void) | null>(null)

  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = Boolean(propNoMotion || reduceMotion || systemReduce)

  const [playing, setPlaying] = useState(!noMotion)
  const [speed, setSpeed] = useState<1 | 1.5 | 0.75>(1)
  const [uiProgress, setUiProgress] = useState(0.14)
  const [isVisible, setIsVisible] = useState(true)
  const [webglReady, setWebglReady] = useState(false)

  const config = getReelConfig(project.slug)
  const flowSteps = project.flow.length > 0 ? project.flow : ['Intake', 'Process', 'Validate', 'Deliver']
  const activeStage = Math.min(flowSteps.length - 1, Math.floor(uiProgress * flowSteps.length))
  const stageCaption = config.stageCaptions[activeStage] ?? config.subtitle

  useEffect(() => {
    setPlaying(!noMotion)
  }, [noMotion])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // For compact thumbnail icons inside orbital nodes, use hardware-accelerated Ken Burns photorealistic texture
  useEffect(() => {
    if (variant === 'thumb') return
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    const prog = gl ? createProgram(gl) : null

    if (!gl || !prog) {
      setWebglReady(false)
      return
    }

    const vao = gl.createVertexArray()
    const buf = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([14, 16, 26, 255]))

    const uniforms = {
      u_tex: gl.getUniformLocation(prog, 'u_tex'),
      u_resolution: gl.getUniformLocation(prog, 'u_resolution'),
      u_imageSize: gl.getUniformLocation(prog, 'u_imageSize'),
      u_pointer: gl.getUniformLocation(prog, 'u_pointer'),
      u_progress: gl.getUniformLocation(prog, 'u_progress'),
      u_time: gl.getUniformLocation(prog, 'u_time'),
      u_refraction: gl.getUniformLocation(prog, 'u_refraction'),
      u_beamStrength: gl.getUniformLocation(prog, 'u_beamStrength'),
      u_accent: gl.getUniformLocation(prog, 'u_accent'),
      u_accentAlt: gl.getUniformLocation(prog, 'u_accentAlt'),
    }

    let imgW = 1600
    let imgH = 900
    let texLoaded = false
    let disposed = false
    let rafId = 0
    let lastTs = 0
    let elapsed = 0

    function syncSize() {
      if (!canvas || !gl) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(2, Math.round(rect.width * dpr))
      canvas.height = Math.max(2, Math.round(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    syncSize()
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    resizeObserver?.observe(canvas)

    function render(p: number, timeSec: number) {
      if (disposed || !gl || !prog || !texLoaded || !canvas) return
      gl.useProgram(prog)
      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(uniforms.u_tex, 0)
      gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height)
      gl.uniform2f(uniforms.u_imageSize, imgW, imgH)
      gl.uniform2f(uniforms.u_pointer, pointerRef.current[0], pointerRef.current[1])
      gl.uniform1f(uniforms.u_progress, p)
      gl.uniform1f(uniforms.u_time, timeSec)
      gl.uniform1f(uniforms.u_refraction, config.refraction)
      gl.uniform1f(uniforms.u_beamStrength, config.beamStrength)
      gl.uniform3fv(uniforms.u_accent, config.accentRgb)
      gl.uniform3fv(uniforms.u_accentAlt, config.accentAltRgb)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    drawFrameRef.current = (p: number) => render(p, elapsed)

    const img = new window.Image()
    img.decoding = 'async'
    img.src = config.imageSrc
    img.onload = () => {
      if (disposed || !gl) return
      imgW = img.naturalWidth || 1600
      imgH = img.naturalHeight || 900
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      texLoaded = true
      setWebglReady(true)
      syncSize()
      render(progressRef.current, elapsed)
    }

    function tick(ts: number) {
      if (disposed) return
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.1, (ts - lastTs) / 1000)
      lastTs = ts
      elapsed += dt

      const next = (progressRef.current + (dt * speed) / LOOP_SECONDS) % 1
      progressRef.current = next
      render(next, elapsed)

      if (ts - lastUiSyncRef.current > 80) {
        lastUiSyncRef.current = ts
        setUiProgress(next)
      }

      rafId = requestAnimationFrame(tick)
    }

    if (!noMotion && playing && isVisible) {
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      disposed = true
      drawFrameRef.current = null
      cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(prog)
    }
  }, [variant, config, noMotion, playing, speed, isVisible])

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (noMotion || e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = -((e.clientY - rect.top) / rect.height - 0.5) * 2
    pointerRef.current = [Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny))]
    if (!playing && drawFrameRef.current) drawFrameRef.current(progressRef.current)
  }

  function handlePointerLeave() {
    pointerRef.current = [0, 0]
    if (!playing && drawFrameRef.current) drawFrameRef.current(progressRef.current)
  }

  function seekTo(nextProgress: number) {
    const clamped = Math.max(0, Math.min(0.999, nextProgress))
    progressRef.current = clamped
    setUiProgress(clamped)
    drawFrameRef.current?.(clamped)
  }

  function cycleSpeed() {
    setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 0.75 : 1))
  }

  if (variant === 'thumb') {
    return (
      <div
        ref={containerRef}
        className={className ? `reel-thumb-wrap ${className}` : 'reel-thumb-wrap'}
        aria-hidden="true"
        style={{ borderColor: `${config.accent}66` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.imageSrc}
          alt=""
          className={noMotion ? 'reel-thumb-img' : 'reel-thumb-img reel-thumb-motion'}
          loading="lazy"
        />
        <span className="reel-thumb-sheen" aria-hidden="true" />
      </div>
    )
  }

  if (variant === 'card' || variant === 'hero') {
    return (
      <div
        ref={containerRef}
        className={className ? `reel-stage reel-stage-${variant} ${className}` : `reel-stage reel-stage-${variant}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Crisp photorealistic poster shown immediately while WebGL2 texture streams or if fallback */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.imageSrc}
          alt={`${project.title} cinema texture preview`}
          className={noMotion || !playing ? 'reel-poster-fallback' : 'reel-poster-fallback reel-poster-kenburns'}
          style={{ opacity: webglReady ? 0 : 1 }}
        />
        <canvas
          ref={canvasRef}
          className="reel-canvas"
          role="img"
          aria-label={`${project.title} realistic cinema motion preview`}
        />
        <div className="reel-film-vignette" aria-hidden="true" />
        {variant === 'hero' && (
          <>
            <div className="reel-hero-badge" aria-hidden="true">
              <span className="reel-rec-dot" />
              <span>{config.code} · STUDIO REEL</span>
            </div>
            <div className="reel-hero-controls">
              <button
                type="button"
                className="reel-mini-btn"
                aria-label={playing ? `Pause ${project.title} motion reel` : `Play ${project.title} motion reel`}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                <span>{playing ? 'LIVE' : 'PAUSED'}</span>
              </button>
            </div>
          </>
        )}
        <div className="reel-progress-hairline" aria-hidden="true">
          <span style={{ transform: `scaleX(${uiProgress})`, background: config.accent }} />
        </div>
      </div>
    )
  }

  // variant === 'player' (interactive Cinema Player on /projects/[slug]#project-media)
  return (
    <div ref={containerRef} className={className ? `reel-player ${className}` : 'reel-player'}>
      <div
        className="reel-player-viewport"
        onClick={() => setPlaying((p) => !p)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.imageSrc}
          alt={`${project.title} cinema reel`}
          className={noMotion || !playing ? 'reel-poster-fallback' : 'reel-poster-fallback reel-poster-kenburns'}
          style={{ opacity: webglReady ? 0 : 1 }}
        />
        <canvas
          ref={canvasRef}
          className="reel-canvas"
          role="img"
          aria-label={`${project.title} interactive cinema motion video`}
        />
        <div className="reel-film-vignette" aria-hidden="true" />
        <div className="reel-player-caption" aria-live="off">
          <span className="reel-rec-dot" aria-hidden="true" />
          <span className="reel-caption-code">{config.code} · {String(activeStage + 1).padStart(2, '0')}</span>
          <span className="reel-caption-text">{stageCaption}</span>
        </div>
        {!playing && (
          <div className="reel-paused-overlay" aria-hidden="true">
            <span className="reel-paused-badge"><Play size={20} /> Paused — click to play</span>
          </div>
        )}
      </div>

      <div className="reel-player-bar">
        <div className="reel-player-actions">
          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label={playing ? 'Pause video reel' : 'Play video reel'}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label="Restart video reel"
            onClick={() => {
              seekTo(0)
              setPlaying(true)
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label={`Change playback speed (currently ${speed}x)`}
            onClick={cycleSpeed}
          >
            <span>{speed}x</span>
          </button>

          <span className="reel-timecode" aria-live="off">{formatTimecode(uiProgress)}</span>
        </div>

        <input
          type="range"
          min={0}
          max={999}
          value={Math.round(uiProgress * 999)}
          aria-label={`Scrub ${project.title} video timeline`}
          className="reel-scrubber"
          onChange={(e) => seekTo(Number(e.target.value) / 999)}
        />

        <div className="reel-chapters" role="group" aria-label="Video chapters matching architecture stages">
          {flowSteps.map((step, idx) => (
            <button
              key={step}
              type="button"
              className="reel-chapter-pill"
              aria-pressed={idx === activeStage}
              onClick={() => {
                seekTo(idx / flowSteps.length + 0.02)
                setPlaying(true)
              }}
            >
              <span>0{idx + 1}</span>
              <b>{step}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
