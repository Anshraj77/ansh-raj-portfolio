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
  scrollImpulse?: number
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

uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform vec2 u_resolution;
uniform vec2 u_imageSizeA;
uniform vec2 u_imageSizeB;
uniform vec2 u_pointer;
uniform float u_progress;
uniform float u_time;
uniform float u_refraction;
uniform float u_beamStrength;
uniform float u_hasSecondary;
uniform float u_scrollImpulse;
uniform float u_punchZoom;
uniform vec2 u_punchPan;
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

vec3 sampleShot(sampler2D tex, vec2 res, vec2 imgSize, vec2 pointer, float angle, float zoomBias, vec2 panBias, float refraction) {
  float dolly = 1.08 + zoomBias + 0.06 * (0.5 - 0.5 * cos(angle)) + 0.015 * sin(angle * 2.0);
  vec2 sway = vec2(sin(angle) * 0.022, cos(angle) * 0.013) + panBias + pointer * 0.018;
  vec2 baseUv = coverUv(v_uv, res, imgSize);
  vec2 camUv = (baseUv - 0.5) / dolly + 0.5 + sway;

  vec3 tap0 = texture(tex, clamp(camUv, 0.004, 0.996)).rgb;
  float luma = dot(tap0, vec3(0.299, 0.587, 0.114));

  vec2 rippleDir = vec2(sin(angle * 2.0 + baseUv.y * 5.0), cos(angle + baseUv.x * 4.0));
  vec2 depthOffset = (sway * 0.42 + rippleDir * 0.0038) * (luma * refraction * 38.0);
  vec2 finalUv = clamp(camUv + depthOffset, 0.004, 0.996);

  float edge = smoothstep(0.18, 0.8, length(v_uv - 0.5));
  float shift = edge * 0.002;
  float r = texture(tex, clamp(finalUv + vec2(shift, 0.0), 0.004, 0.996)).r;
  float g = texture(tex, finalUv).g;
  float b = texture(tex, clamp(finalUv - vec2(shift, 0.0), 0.004, 0.996)).b;
  return vec3(r, g, b);
}

void main() {
  float shiftedP = fract(u_progress + u_scrollImpulse * 0.18);
  float angle = shiftedP * 6.28318530718;

  // Seamless periodic cross-dissolve between Scene A (0.0..0.46) and Scene B (0.50..0.94)
  float mixB = smoothstep(0.38, 0.52, shiftedP) * (1.0 - smoothstep(0.86, 0.98, shiftedP));

  vec3 colA = sampleShot(u_texA, u_resolution, u_imageSizeA, u_pointer, angle, 0.0, vec2(0.0), u_refraction);
  // If single image, Shot B executes a targeted macro zoom punch-in onto the primary subject
  float punchZoom = mix(u_punchZoom, 0.02, u_hasSecondary);
  vec2 punchPan = mix(u_punchPan, vec2(-0.012, -0.008), u_hasSecondary);
  vec3 colB = sampleShot(u_texB, u_resolution, u_imageSizeB, u_pointer, angle + 1.57, punchZoom, punchPan, u_refraction);

  vec3 col = mix(colA, colB, mixB);
  float luma = dot(col, vec3(0.299, 0.587, 0.114));

  // Travelling volumetric key-light / caustic sweep across bright specular surfaces
  float diag = (v_uv.x * 1.15 - v_uv.y * 0.55);
  float sweepPhase = fract(shiftedP * 1.0 - diag * 0.65);
  float sweepBand = smoothstep(0.24, 0.5, sweepPhase) * (1.0 - smoothstep(0.5, 0.76, sweepPhase));
  float specMask = pow(clamp(luma * 1.2, 0.0, 1.0), 1.45);
  vec3 tintBeam = mix(u_accent, u_accentAlt, 0.5 + 0.5 * sin(angle + v_uv.x * 3.0));
  col += tintBeam * sweepBand * (0.12 + specMask * 0.88) * u_beamStrength;

  // Ambient studio rim breathing
  float rim = smoothstep(0.85, 0.15, length(v_uv - vec2(0.5 + sin(angle) * 0.2, 0.45 + cos(angle) * 0.15)));
  col += tintBeam * rim * 0.04;

  // Organic 35mm cinema grain
  float grain = (hash12(gl_FragCoord.xy + fract(u_time * 37.0) * 197.0) - 0.5) * 0.024;
  col += grain;

  // Soft cinema vignette
  float vignette = 1.0 - smoothstep(0.45, 0.96, length(v_uv - 0.5)) * 0.27;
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

function initTexture(gl: WebGL2RenderingContext) {
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([14, 16, 26, 255]))
  return tex
}

function formatTimecode(progress: number) {
  const sec = Math.min(LOOP_SECONDS, Math.floor(progress * LOOP_SECONDS))
  return `00:${String(sec).padStart(2, '0')} / 00:${LOOP_SECONDS}`
}

export function ProjectAnimatedVideo({ project, variant, noMotion: propNoMotion, scrollImpulse = 0, className }: ProjectAnimatedVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0.14)
  const pointerRef = useRef<[number, number]>([0, 0])
  const scrollImpulseRef = useRef(scrollImpulse)
  const lastUiSyncRef = useRef(0)
  const drawFrameRef = useRef<((progress: number) => void) | null>(null)

  scrollImpulseRef.current = scrollImpulse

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
  const isHelmetAnpr = project.slug === 'helmet-detection'
  const anprPhase = uiProgress >= 0.42 && uiProgress <= 0.94 ? 'plate' : 'rider'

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

    const texA = initTexture(gl)
    const texB = initTexture(gl)

    const uniforms = {
      u_texA: gl.getUniformLocation(prog, 'u_texA'),
      u_texB: gl.getUniformLocation(prog, 'u_texB'),
      u_resolution: gl.getUniformLocation(prog, 'u_resolution'),
      u_imageSizeA: gl.getUniformLocation(prog, 'u_imageSizeA'),
      u_imageSizeB: gl.getUniformLocation(prog, 'u_imageSizeB'),
      u_pointer: gl.getUniformLocation(prog, 'u_pointer'),
      u_progress: gl.getUniformLocation(prog, 'u_progress'),
      u_time: gl.getUniformLocation(prog, 'u_time'),
      u_refraction: gl.getUniformLocation(prog, 'u_refraction'),
      u_beamStrength: gl.getUniformLocation(prog, 'u_beamStrength'),
      u_hasSecondary: gl.getUniformLocation(prog, 'u_hasSecondary'),
      u_scrollImpulse: gl.getUniformLocation(prog, 'u_scrollImpulse'),
      u_punchZoom: gl.getUniformLocation(prog, 'u_punchZoom'),
      u_punchPan: gl.getUniformLocation(prog, 'u_punchPan'),
      u_accent: gl.getUniformLocation(prog, 'u_accent'),
      u_accentAlt: gl.getUniformLocation(prog, 'u_accentAlt'),
    }

    let imgWA = 1600
    let imgHA = 900
    let imgWB = 1600
    let imgHB = 900
    let loadedA = false
    let loadedB = false
    const hasSecondary = Boolean(config.secondaryImageSrc)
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
      if (disposed || !gl || !prog || !loadedA || !canvas) return
      gl.useProgram(prog)
      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texA)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, loadedB ? texB : texA)
      gl.uniform1i(uniforms.u_texA, 0)
      gl.uniform1i(uniforms.u_texB, 1)
      gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height)
      gl.uniform2f(uniforms.u_imageSizeA, imgWA, imgHA)
      gl.uniform2f(uniforms.u_imageSizeB, loadedB ? imgWB : imgWA, loadedB ? imgHB : imgHA)
      gl.uniform2f(uniforms.u_pointer, pointerRef.current[0], pointerRef.current[1])
      gl.uniform1f(uniforms.u_progress, p)
      gl.uniform1f(uniforms.u_time, timeSec)
      gl.uniform1f(uniforms.u_refraction, config.refraction)
      gl.uniform1f(uniforms.u_beamStrength, config.beamStrength)
      gl.uniform1f(uniforms.u_hasSecondary, loadedB && hasSecondary ? 1.0 : 0.0)
      gl.uniform1f(uniforms.u_scrollImpulse, scrollImpulseRef.current)
      gl.uniform1f(uniforms.u_punchZoom, config.punchZoom ?? 0.16)
      gl.uniform2f(uniforms.u_punchPan, config.punchPan?.[0] ?? -0.022, config.punchPan?.[1] ?? 0.014)
      gl.uniform3fv(uniforms.u_accent, config.accentRgb)
      gl.uniform3fv(uniforms.u_accentAlt, config.accentAltRgb)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    drawFrameRef.current = (p: number) => render(p, elapsed)

    const imgA = new window.Image()
    imgA.decoding = 'async'
    imgA.src = config.imageSrc
    imgA.onload = () => {
      if (disposed || !gl) return
      imgWA = imgA.naturalWidth || 1600
      imgHA = imgA.naturalHeight || 900
      gl.bindTexture(gl.TEXTURE_2D, texA)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgA)
      loadedA = true
      setWebglReady(true)
      syncSize()
      render(progressRef.current, elapsed)
    }

    if (config.secondaryImageSrc) {
      const imgB = new window.Image()
      imgB.decoding = 'async'
      imgB.src = config.secondaryImageSrc
      imgB.onload = () => {
        if (disposed || !gl) return
        imgWB = imgB.naturalWidth || 1600
        imgHB = imgB.naturalHeight || 900
        gl.bindTexture(gl.TEXTURE_2D, texB)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgB)
        loadedB = true
      }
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
      gl.deleteTexture(texA)
      gl.deleteTexture(texB)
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
          aria-label={`${project.title} realistic multi-scene cinema video preview`}
        />
        <div className="reel-film-vignette" aria-hidden="true" />
        {isHelmetAnpr && (
          <div className="reel-anpr-overlay" data-phase={anprPhase} aria-hidden="true">
            <span className="reel-anpr-tag">
              {anprPhase === 'plate' ? 'ANPR · NUMBER PLATE DETECTED · LOCKED' : 'YOLOv8 · UNHELMETED RIDER FLAGGED'}
            </span>
          </div>
        )}
        {variant === 'hero' && (
          <>
            <div className="reel-hero-badge" aria-hidden="true">
              <span className="reel-rec-dot" />
              <span>{config.code} · {config.secondaryImageSrc ? 'DUAL SCENE REEL' : 'STUDIO REEL'}</span>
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
        {isHelmetAnpr && (
          <div className="reel-anpr-overlay" data-phase={anprPhase} aria-hidden="true">
            <span className="reel-anpr-tag">
              {anprPhase === 'plate' ? 'ANPR · NUMBER PLATE DETECTED · LOCKED' : 'YOLOv8 · UNHELMETED RIDER FLAGGED'}
            </span>
          </div>
        )}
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
