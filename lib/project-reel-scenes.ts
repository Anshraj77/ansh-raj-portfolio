export type ReelPalette = {
  bgTop: string
  bgBottom: string
  accent: string
  accentAlt: string
  ok: string
  warn: string
  code: string
  subtitle: string
}

export const projectReelPalettes: Record<string, ReelPalette> = {
  novapryx: {
    bgTop: '#0b0e1e',
    bgBottom: '#13112b',
    accent: '#8b5cf6',
    accentAlt: '#38bdf8',
    ok: '#34d399',
    warn: '#fbbf24',
    code: 'NVPX-01',
    subtitle: 'LEAD SCORING · LANGGRAPH + SHA-256 APPROVAL',
  },
  ruview: {
    bgTop: '#071419',
    bgBottom: '#0b1e29',
    accent: '#14b8a6',
    accentAlt: '#38bdf8',
    ok: '#4ade80',
    warn: '#facc15',
    code: 'RUVW-02',
    subtitle: 'CSI WIFI SENSING · ANDROID STREAM',
  },
  whykart: {
    bgTop: '#130f1e',
    bgBottom: '#1f1633',
    accent: '#f59e0b',
    accentAlt: '#818cf8',
    ok: '#34d399',
    warn: '#fb7185',
    code: 'WHYK-03',
    subtitle: 'REDIS STREAMS · ADAPTIVE RANKER',
  },
  'careconnect-ai': {
    bgTop: '#071618',
    bgBottom: '#12182b',
    accent: '#10b981',
    accentAlt: '#a78bfa',
    ok: '#34d399',
    warn: '#38bdf8',
    code: 'CARE-04',
    subtitle: 'OLLAMA LOCAL LLM · CLINICAL VALIDATION',
  },
  'lung-cancer-detection': {
    bgTop: '#091122',
    bgBottom: '#151230',
    accent: '#60a5fa',
    accentAlt: '#c084fc',
    ok: '#34d399',
    warn: '#f472b6',
    code: 'LUNG-05',
    subtitle: 'CT SLICE CLASSIFICATION · SVM 98.64%',
  },
  'pose-based-exercise-analysis': {
    bgTop: '#091418',
    bgBottom: '#101d1c',
    accent: '#a3e635',
    accentAlt: '#22d3ee',
    ok: '#4ade80',
    warn: '#facc15',
    code: 'POSE-06',
    subtitle: 'ML KIT LANDMARKS · KNEE KINEMATICS',
  },
  'helmet-detection': {
    bgTop: '#160b14',
    bgBottom: '#1e1418',
    accent: '#f43f5e',
    accentAlt: '#fbbf24',
    ok: '#22c55e',
    warn: '#ef4444',
    code: 'HELM-07',
    subtitle: 'YOLOV8 ROAD SAFETY · LIVE BBOX',
  },
}

const fallbackPalette: ReelPalette = {
  bgTop: '#0b0f1d',
  bgBottom: '#161b30',
  accent: '#8faeff',
  accentAlt: '#38bdf8',
  ok: '#34d399',
  warn: '#fbbf24',
  code: 'PROJ-AI',
  subtitle: 'INTERACTIVE PIPELINE PREVIEW',
}

export function getReelPalette(slug: string): ReelPalette {
  return projectReelPalettes[slug] ?? fallbackPalette
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function easeInOut(t: number) {
  const x = clamp01(t)
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, palette: ReelPalette, p: number, isThumb: boolean) {
  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, palette.bgTop)
  grad.addColorStop(1, palette.bgBottom)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  const glowX = w * (0.28 + Math.sin(p * Math.PI * 2) * 0.14)
  const glowY = h * (0.35 + Math.cos(p * Math.PI * 2) * 0.12)
  const orb = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(w, h) * 0.72)
  orb.addColorStop(0, `${palette.accent}3a`)
  orb.addColorStop(0.55, `${palette.accentAlt}16`)
  orb.addColorStop(1, 'transparent')
  ctx.fillStyle = orb
  ctx.fillRect(0, 0, w, h)

  if (!isThumb) {
    const step = Math.max(22, Math.round(w / 22))
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
    }
    ctx.stroke()

    const scanY = (p * 1.4 % 1) * h
    const scanGrad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18)
    scanGrad.addColorStop(0, 'transparent')
    scanGrad.addColorStop(0.5, `${palette.accentAlt}1f`)
    scanGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = scanGrad
    ctx.fillRect(0, scanY - 18, w, 36)
  }
}

function drawNovaPryxScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    const cx = w / 2
    const cy = h / 2
    const r = w * 0.32
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.lineWidth = Math.max(2, w * 0.08)
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()

    const sweep = 0.65 + Math.sin(p * Math.PI * 2) * 0.25
    ctx.strokeStyle = pal.accentAlt
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep)
    ctx.stroke()

    ctx.fillStyle = pal.ok
    ctx.beginPath()
    ctx.arc(cx + Math.cos(p * Math.PI * 4) * r * 0.42, cy + Math.sin(p * Math.PI * 4) * r * 0.42, Math.max(2, w * 0.09), 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const stage = Math.floor(p * 4) % 4
  const padX = w * 0.075
  const topY = h * 0.23
  const boxH = h * 0.56

  // Left card: Deterministic 0-100 Score Dial
  const dialCardW = w * 0.34
  roundRectPath(ctx, padX, topY, dialCardW, boxH, 14)
  ctx.fillStyle = 'rgba(13, 18, 36, 0.78)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  const cx = padX + dialCardW / 2
  const cy = topY + boxH * 0.47
  const rad = Math.min(dialCardW, boxH) * 0.3
  const scoreProgress = 0.62 + 0.32 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2 - 0.6))
  const scoreVal = Math.round(scoreProgress * 100)

  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = Math.max(5, w * 0.012)
  ctx.beginPath()
  ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 2.25)
  ctx.stroke()

  const arcGrad = ctx.createLinearGradient(cx - rad, cy, cx + rad, cy)
  arcGrad.addColorStop(0, pal.accent)
  arcGrad.addColorStop(1, pal.ok)
  ctx.strokeStyle = arcGrad
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * scoreProgress)
  ctx.stroke()

  ctx.fillStyle = '#f8fafc'
  ctx.textAlign = 'center'
  ctx.font = `700 ${Math.round(w * 0.044)}px system-ui, sans-serif`
  ctx.fillText(String(scoreVal), cx, cy + w * 0.012)
  ctx.fillStyle = 'rgba(203,213,225,0.75)'
  ctx.font = `600 ${Math.round(w * 0.017)}px monospace`
  ctx.fillText('LEAD SCORE', cx, cy + rad * 0.78)

  // Right card: 4-Node LangGraph + SHA-256 Approval Flow
  const pipeX = padX + dialCardW + w * 0.04
  const pipeW = w - pipeX - padX
  roundRectPath(ctx, pipeX, topY, pipeW, boxH, 14)
  ctx.fillStyle = 'rgba(13, 18, 36, 0.78)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.stroke()

  const nodes = ['INGEST', 'LANGGRAPH', 'SHA-256 SIGN', 'OUTBOX']
  const nodeY = topY + boxH * 0.42
  const spacing = pipeW / 4.4
  const startX = pipeX + spacing * 0.7

  // Edge line
  ctx.strokeStyle = 'rgba(148,163,184,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(startX, nodeY)
  ctx.lineTo(startX + spacing * 3, nodeY)
  ctx.stroke()

  // Travelling signal packet
  const packetProgress = (p * 2) % 1
  const packetX = startX + packetProgress * spacing * 3
  const sigGrad = ctx.createLinearGradient(Math.max(startX, packetX - 50), nodeY, packetX, nodeY)
  sigGrad.addColorStop(0, 'transparent')
  sigGrad.addColorStop(1, pal.accentAlt)
  ctx.strokeStyle = sigGrad
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.moveTo(Math.max(startX, packetX - 50), nodeY)
  ctx.lineTo(packetX, nodeY)
  ctx.stroke()

  ctx.fillStyle = pal.accentAlt
  ctx.beginPath()
  ctx.arc(packetX, nodeY, Math.max(4, w * 0.008), 0, Math.PI * 2)
  ctx.fill()

  nodes.forEach((label, idx) => {
    const nx = startX + idx * spacing
    const active = idx === stage
    const r = Math.max(10, w * 0.024)
    ctx.fillStyle = active ? pal.accent : '#161f38'
    ctx.strokeStyle = active ? '#fff' : idx < stage ? pal.ok : 'rgba(255,255,255,0.22)'
    ctx.lineWidth = active ? 2.2 : 1.4
    ctx.beginPath()
    ctx.arc(nx, nodeY, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = active ? '#ffffff' : 'rgba(226,232,240,0.75)'
    ctx.font = `600 ${Math.round(w * 0.0155)}px monospace`
    ctx.fillText(label, nx, nodeY + r + w * 0.032)
  })

  // Approval cryptographic status footer inside right panel
  const badgeW = pipeW * 0.84
  const badgeX = pipeX + (pipeW - badgeW) / 2
  const badgeY = topY + boxH * 0.72
  roundRectPath(ctx, badgeX, badgeY, badgeW, boxH * 0.19, 8)
  ctx.fillStyle = stage >= 2 ? 'rgba(52, 211, 153, 0.16)' : 'rgba(139, 92, 246, 0.16)'
  ctx.fill()
  ctx.strokeStyle = stage >= 2 ? pal.ok : pal.accent
  ctx.stroke()
  ctx.fillStyle = stage >= 2 ? pal.ok : '#e2e8f0'
  ctx.font = `600 ${Math.round(w * 0.017)}px monospace`
  ctx.fillText(
    stage >= 2 ? '2ND-PERSON DIGEST VERIFIED · SLACK READY' : 'CHECKPOINT PERSISTED · CELERY WORKER',
    pipeX + pipeW / 2,
    badgeY + boxH * 0.125,
  )
}

function drawRuViewScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    const cx = w / 2
    const cy = h * 0.65
    for (let i = 0; i < 3; i++) {
      const rp = (p + i * 0.33) % 1
      ctx.strokeStyle = pal.accent
      ctx.globalAlpha = 1 - rp
      ctx.lineWidth = Math.max(1.8, w * 0.07)
      ctx.beginPath()
      ctx.arc(cx, cy, w * (0.14 + rp * 0.42), -Math.PI * 0.82, -Math.PI * 0.18)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = pal.accentAlt
    ctx.beginPath()
    ctx.arc(cx, cy, Math.max(2, w * 0.09), 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const txX = w * 0.14
  const rxX = w * 0.86
  const midY = h * 0.5

  // Concentric WiFi rings from TX & RX
  for (let i = 0; i < 5; i++) {
    const ringP = (p * 1.5 + i * 0.2) % 1
    const alpha = (1 - ringP) * 0.55
    ctx.strokeStyle = `rgba(20, 184, 166, ${alpha.toFixed(3)})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(txX, midY, ringP * w * 0.46, -0.75, 0.75)
    ctx.stroke()

    ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(rxX, midY, ringP * w * 0.46, Math.PI - 0.75, Math.PI + 0.75)
    ctx.stroke()
  }

  // Moving subject distorting WiFi CSI phase
  const personX = w * (0.4 + Math.sin(p * Math.PI * 2) * 0.14)
  ctx.fillStyle = 'rgba(20, 184, 166, 0.22)'
  ctx.strokeStyle = pal.ok
  ctx.lineWidth = 2
  roundRectPath(ctx, personX - w * 0.04, h * 0.34, w * 0.08, h * 0.32, 22)
  ctx.fill()
  ctx.stroke()

  // Live CSI Amplitude Wave across middle
  ctx.strokeStyle = pal.accentAlt
  ctx.lineWidth = 2.4
  ctx.beginPath()
  for (let x = txX; x <= rxX; x += 6) {
    const norm = (x - txX) / (rxX - txX)
    const dist = Math.exp(-Math.pow((x - personX) / (w * 0.09), 2))
    const amp = (0.04 + dist * 0.13) * h
    const y = midY + Math.sin(norm * 24 - p * Math.PI * 10) * amp
    if (x === txX) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // TX / RX endpoints
  ;[
    { x: txX, label: 'TX NODE' },
    { x: rxX, label: 'ANDROID RX' },
  ].forEach(({ x, label }) => {
    ctx.fillStyle = '#0f2933'
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, midY, Math.max(12, w * 0.025), 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#e2e8f0'
    ctx.textAlign = 'center'
    ctx.font = `600 ${Math.round(w * 0.017)}px monospace`
    ctx.fillText(label, x, midY + h * 0.12)
  })
}

function drawWhyKartScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    const shift = Math.sin(p * Math.PI * 2) * 0.5 + 0.5
    const widths = [0.68, 0.44 + shift * 0.34, 0.38]
    widths.forEach((ratio, idx) => {
      const y = h * (0.24 + idx * 0.24)
      ctx.fillStyle = idx === 1 ? pal.accent : 'rgba(255,255,255,0.45)'
      roundRectPath(ctx, w * 0.16, y, w * 0.68 * ratio, h * 0.14, 3)
      ctx.fill()
    })
    return
  }

  const swap = easeInOut(clamp01((Math.sin(p * Math.PI * 2 - 0.5) + 0.7) / 1.4))
  const items = [
    { name: 'Studio Headphones Mini', score: lerp(92, 74, swap), rankY: lerp(0, 1, swap), color: pal.accentAlt },
    { name: 'iPhone 17 Pro', score: lerp(71, 98, swap), rankY: lerp(1, 0, swap), color: pal.accent },
    { name: 'USB-C Studio Dock', score: 66, rankY: 2, color: '#64748b' },
  ]

  // Stream event pill top
  ctx.fillStyle = 'rgba(245, 158, 11, 0.15)'
  ctx.strokeStyle = pal.accent
  ctx.lineWidth = 1.2
  roundRectPath(ctx, w * 0.09, h * 0.21, w * 0.82, h * 0.11, 8)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef3c7'
  ctx.textAlign = 'left'
  ctx.font = `600 ${Math.round(w * 0.0175)}px monospace`
  ctx.fillText(
    swap > 0.5 ? 'REDIS STREAM -> 4× ELECTRONICS VIEWS DETECTED -> RE-RANKING #1' : 'SESSION START · GIFT MODE OFF · BASELINE RANKING',
    w * 0.115,
    h * 0.28,
  )

  const rowX = w * 0.09
  const rowW = w * 0.82
  const rowH = h * 0.145
  const baseTop = h * 0.37
  const gap = h * 0.175

  items.forEach((item) => {
    const y = baseTop + item.rankY * gap
    const isTop = item.rankY < 0.3
    roundRectPath(ctx, rowX, y, rowW, rowH, 10)
    ctx.fillStyle = isTop ? 'rgba(245, 158, 11, 0.18)' : 'rgba(15, 23, 42, 0.82)'
    ctx.fill()
    ctx.strokeStyle = isTop ? pal.accent : 'rgba(255,255,255,0.14)'
    ctx.lineWidth = isTop ? 2 : 1
    ctx.stroke()

    // Affinity bar
    const barW = ((rowW * 0.36) * item.score) / 100
    roundRectPath(ctx, rowX + rowW * 0.56, y + rowH * 0.32, barW, rowH * 0.36, 4)
    ctx.fillStyle = item.color
    ctx.fill()

    ctx.fillStyle = '#f8fafc'
    ctx.textAlign = 'left'
    ctx.font = `600 ${Math.round(w * 0.022)}px system-ui, sans-serif`
    ctx.fillText(item.name, rowX + w * 0.03, y + rowH * 0.62)

    ctx.fillStyle = '#cbd5e1'
    ctx.textAlign = 'right'
    ctx.font = `700 ${Math.round(w * 0.018)}px monospace`
    ctx.fillText(`${Math.round(item.score)} pts`, rowX + rowW - w * 0.025, y + rowH * 0.61)
  })
}

function drawCareConnectScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = Math.max(2, w * 0.08)
    ctx.lineCap = 'round'
    ctx.beginPath()
    const sweepX = w * 0.14
    const base = h * 0.55
    ctx.moveTo(sweepX, base)
    ctx.lineTo(w * 0.34, base)
    ctx.lineTo(w * 0.44, h * 0.25)
    ctx.lineTo(w * 0.56, h * 0.78)
    ctx.lineTo(w * 0.68, base)
    ctx.lineTo(w * 0.86, base)
    ctx.stroke()

    ctx.fillStyle = pal.accentAlt
    const pulseX = lerp(w * 0.14, w * 0.86, p)
    ctx.beginPath()
    ctx.arc(pulseX, base, Math.max(2, w * 0.09), 0, Math.PI * 2)
    ctx.fill()
    return
  }

  // Left: Live clinical ECG trace
  const cardX = w * 0.075
  const cardY = h * 0.24
  const cardW = w * 0.46
  const cardH = h * 0.54
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 14)
  ctx.fillStyle = 'rgba(7, 22, 24, 0.86)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)'
  ctx.lineWidth = 1.4
  ctx.stroke()

  ctx.strokeStyle = pal.accent
  ctx.lineWidth = 2.6
  ctx.beginPath()
  const midY = cardY + cardH * 0.54
  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const x = cardX + 14 + t * (cardW - 28)
    const phase = (t * 2.2 - p * 2 + 10) % 1
    let dy = 0
    if (phase > 0.42 && phase < 0.48) dy = -cardH * 0.12
    else if (phase >= 0.48 && phase < 0.54) dy = -cardH * 0.34
    else if (phase >= 0.54 && phase < 0.6) dy = cardH * 0.18
    const y = midY + dy
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.fillStyle = pal.ok
  ctx.textAlign = 'left'
  ctx.font = `700 ${Math.round(w * 0.0175)}px monospace`
  ctx.fillText('VITALS + INPUT VALIDATED ✓', cardX + 16, cardY + 26)

  // Right: Local LLM selector cycling Llama / Qwen / Gemma / Nemotron
  const models = ['Llama 3.2', 'Qwen 2.5', 'Gemma 2', 'Nemotron']
  const activeIdx = Math.floor(p * 4) % 4
  const rx = cardX + cardW + w * 0.04
  const rw = w - rx - cardX
  roundRectPath(ctx, rx, cardY, rw, cardH, 14)
  ctx.fillStyle = 'rgba(18, 24, 43, 0.88)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)'
  ctx.stroke()

  ctx.fillStyle = '#e2e8f0'
  ctx.font = `600 ${Math.round(w * 0.0175)}px monospace`
  ctx.fillText('OLLAMA LOCAL API', rx + 16, cardY + 26)

  models.forEach((name, idx) => {
    const my = cardY + 42 + idx * (cardH - 58) * 0.25
    const mh = (cardH - 68) * 0.22
    const active = idx === activeIdx
    roundRectPath(ctx, rx + 14, my, rw - 28, mh, 8)
    ctx.fillStyle = active ? 'rgba(167, 139, 250, 0.24)' : 'rgba(255,255,255,0.04)'
    ctx.fill()
    ctx.strokeStyle = active ? pal.accentAlt : 'rgba(255,255,255,0.1)'
    ctx.stroke()

    ctx.fillStyle = active ? '#ffffff' : '#94a3b8'
    ctx.font = `600 ${Math.round(w * 0.019)}px monospace`
    ctx.fillText(name, rx + 26, my + mh * 0.64)
  })
}

function drawLungScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    const cx = w / 2
    const cy = h / 2
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = Math.max(1.6, w * 0.06)
    ctx.strokeRect(w * 0.2, h * 0.2, w * 0.24, h * 0.56)
    ctx.strokeRect(w * 0.56, h * 0.2, w * 0.24, h * 0.56)
    const beamY = h * (0.2 + ((p * 2) % 1) * 0.56)
    ctx.strokeStyle = pal.accentAlt
    ctx.beginPath()
    ctx.moveTo(w * 0.14, beamY)
    ctx.lineTo(w * 0.86, beamY)
    ctx.stroke()
    ctx.fillStyle = pal.ok
    ctx.beginPath()
    ctx.arc(cx + w * 0.18, cy, Math.max(2, w * 0.08), 0, Math.PI * 2)
    ctx.fill()
    return
  }

  // Left: CT Thorax frame + laser sweep
  const boxX = w * 0.09
  const boxY = h * 0.23
  const boxS = Math.min(w * 0.34, h * 0.56)
  roundRectPath(ctx, boxX, boxY, boxS, boxS, 14)
  ctx.fillStyle = '#070b18'
  ctx.fill()
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.38)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // Stylized lung lobes inside CT
  ctx.fillStyle = 'rgba(96, 165, 250, 0.16)'
  ctx.strokeStyle = pal.accent
  ctx.lineWidth = 2
  ;[0.33, 0.67].forEach((rx) => {
    ctx.beginPath()
    ctx.ellipse(boxX + boxS * rx, boxY + boxS * 0.52, boxS * 0.14, boxS * 0.3, rx < 0.5 ? -0.14 : 0.14, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  })

  // ROI detection box
  const roiPulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 6)
  ctx.strokeStyle = pal.warn
  ctx.lineWidth = 1.8 + roiPulse
  ctx.strokeRect(boxX + boxS * 0.61, boxY + boxS * 0.36, boxS * 0.16, boxS * 0.16)

  // Moving CT laser slice
  const sliceY = boxY + ((p * 1.8) % 1) * boxS
  ctx.strokeStyle = pal.accentAlt
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(boxX + 6, sliceY)
  ctx.lineTo(boxX + boxS - 6, sliceY)
  ctx.stroke()

  // Right: Classical ML + CNN comparison bars
  const rx = boxX + boxS + w * 0.05
  const rw = w - rx - w * 0.08
  const models = [
    { name: 'SVM (HOG + GLCM)', acc: 98.64, color: pal.ok },
    { name: 'Random Forest', acc: 90.45, color: pal.accent },
    { name: 'CNN (128×128)', acc: 95.4, color: pal.accentAlt },
  ]

  models.forEach((m, idx) => {
    const y = boxY + idx * (boxS * 0.34)
    const fillProg = easeInOut(clamp01((p * 1.6 - idx * 0.14) % 1.2))
    const pct = (m.acc * (0.72 + 0.28 * fillProg))

    ctx.fillStyle = '#e2e8f0'
    ctx.textAlign = 'left'
    ctx.font = `600 ${Math.round(w * 0.02)}px system-ui, sans-serif`
    ctx.fillText(m.name, rx, y + 18)

    ctx.textAlign = 'right'
    ctx.fillStyle = m.color
    ctx.font = `700 ${Math.round(w * 0.019)}px monospace`
    ctx.fillText(`${m.acc.toFixed(2)}%`, rx + rw, y + 18)

    roundRectPath(ctx, rx, y + 26, rw, 11, 5.5)
    ctx.fillStyle = 'rgba(255,255,255,0.09)'
    ctx.fill()

    roundRectPath(ctx, rx, y + 26, (rw * pct) / 100, 11, 5.5)
    ctx.fillStyle = m.color
    ctx.fill()
  })
}

function drawPoseScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  const depth = 0.5 - 0.5 * Math.cos(p * Math.PI * 2 * 2) // 2 squat reps per 10s loop
  const kneeAngle = Math.round(lerp(170, 84, depth))
  const inDepth = kneeAngle <= 105

  if (isThumb) {
    const cx = w * 0.5
    const hipY = lerp(h * 0.48, h * 0.62, depth)
    const kneeX = cx + lerp(w * 0.03, w * 0.18, depth)
    const kneeY = lerp(h * 0.67, h * 0.66, depth)
    ctx.strokeStyle = inDepth ? pal.accent : pal.accentAlt
    ctx.lineWidth = Math.max(2, w * 0.09)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - w * 0.05, hipY - h * 0.24)
    ctx.lineTo(cx, hipY)
    ctx.lineTo(kneeX, kneeY)
    ctx.lineTo(cx + w * 0.05, h * 0.85)
    ctx.stroke()
    return
  }

  // Skeleton rig on left half
  const baseFootX = w * 0.34
  const floorY = h * 0.78
  const ankle = { x: baseFootX, y: floorY }
  const knee = { x: baseFootX + lerp(w * 0.01, w * 0.09, depth), y: floorY - h * 0.19 }
  const hip = { x: baseFootX - lerp(w * 0.01, w * 0.11, depth), y: floorY - lerp(h * 0.37, h * 0.23, depth) }
  const shoulder = { x: hip.x + lerp(0, w * 0.05, depth), y: hip.y - h * 0.18 }
  const head = { x: shoulder.x + w * 0.01, y: shoulder.y - h * 0.075 }

  // Floor reference
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(w * 0.14, floorY + 6)
  ctx.lineTo(w * 0.52, floorY + 6)
  ctx.stroke()

  // Skeleton limbs
  ctx.strokeStyle = inDepth ? pal.accent : pal.accentAlt
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(shoulder.x, shoulder.y)
  ctx.lineTo(hip.x, hip.y)
  ctx.lineTo(knee.x, knee.y)
  ctx.lineTo(ankle.x, ankle.y)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(head.x, head.y, Math.max(10, w * 0.024), 0, Math.PI * 2)
  ctx.stroke()

  ;[shoulder, hip, knee, ankle].forEach((pt) => {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2)
    ctx.fill()
  })

  // Right HUD telemetry panel
  const hudX = w * 0.56
  const hudW = w * 0.35
  roundRectPath(ctx, hudX, h * 0.25, hudW, h * 0.52, 14)
  ctx.fillStyle = 'rgba(9, 20, 24, 0.84)'
  ctx.fill()
  ctx.strokeStyle = inDepth ? pal.accent : 'rgba(255,255,255,0.14)'
  ctx.stroke()

  ctx.fillStyle = '#94a3b8'
  ctx.textAlign = 'left'
  ctx.font = `600 ${Math.round(w * 0.017)}px monospace`
  ctx.fillText('KNEE LANDMARK ANGLE', hudX + 18, h * 0.35)

  ctx.fillStyle = inDepth ? pal.accent : '#f8fafc'
  ctx.font = `700 ${Math.round(w * 0.062)}px system-ui, sans-serif`
  ctx.fillText(`${kneeAngle}°`, hudX + 18, h * 0.5)

  const reps = Math.floor(p * 2) + 1
  ctx.fillStyle = pal.accentAlt
  ctx.font = `700 ${Math.round(w * 0.024)}px monospace`
  ctx.fillText(`REPS LOGGED: 0${reps}`, hudX + 18, h * 0.64)
  ctx.fillStyle = inDepth ? pal.accent : '#cbd5e1'
  ctx.font = `600 ${Math.round(w * 0.017)}px monospace`
  ctx.fillText(inDepth ? 'PHASE: PARALLEL DEPTH ✓' : 'PHASE: TRACKING LANDMARKS', hudX + 18, h * 0.71)
}

function drawHelmetScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, isThumb: boolean, pal: ReelPalette) {
  if (isThumb) {
    const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 6)
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = Math.max(2, w * 0.075)
    ctx.strokeRect(w * 0.18, h * 0.2, w * 0.64, h * 0.6)
    ctx.fillStyle = pal.accentAlt
    ctx.globalAlpha = 0.45 + pulse * 0.55
    ctx.beginPath()
    ctx.arc(w * 0.5, h * 0.42, w * 0.14, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    return
  }

  // Animated road lanes
  const roadY = h * 0.66
  ctx.fillStyle = 'rgba(255,255,255,0.04)'
  ctx.fillRect(0, roadY, w, h - roadY)
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)'
  ctx.lineWidth = 3
  for (let i = -1; i < 7; i++) {
    const dx = ((i * 0.18 - (p * 1.8) % 0.18) + 1) % 1.15
    ctx.beginPath()
    ctx.moveTo(dx * w, h * 0.78)
    ctx.lineTo(dx * w + w * 0.08, h * 0.78)
    ctx.stroke()
  }

  // Two rider tracks with YOLOv8 bounding boxes
  const r1x = w * (0.28 + Math.sin(p * Math.PI * 2) * 0.05)
  const r2x = w * (0.64 - Math.sin(p * Math.PI * 2) * 0.05)
  const riders = [
    { x: r1x, label: 'HELMET · 0.96', color: pal.ok, helmet: true },
    { x: r2x, label: 'NO HELMET · 0.94', color: pal.warn, helmet: false },
  ]

  riders.forEach(({ x, label, color, helmet }) => {
    const boxW = w * 0.19
    const boxH = h * 0.43
    const bx = x - boxW / 2
    const by = h * 0.26

    // Silhouette
    ctx.fillStyle = 'rgba(255,255,255,0.14)'
    roundRectPath(ctx, x - boxW * 0.28, by + boxH * 0.35, boxW * 0.56, boxH * 0.5, 10)
    ctx.fill()
    ctx.fillStyle = helmet ? pal.ok : pal.warn
    ctx.beginPath()
    ctx.arc(x, by + boxH * 0.22, boxW * 0.16, 0, Math.PI * 2)
    ctx.fill()

    // YOLO bbox + corner highlights
    ctx.strokeStyle = color
    ctx.lineWidth = 2.4
    ctx.strokeRect(bx, by, boxW, boxH)

    // Confidence tag
    ctx.fillStyle = color
    roundRectPath(ctx, bx, by - 22, boxW, 20, 4)
    ctx.fill()
    ctx.fillStyle = '#090d16'
    ctx.textAlign = 'center'
    ctx.font = `700 ${Math.round(w * 0.0155)}px monospace`
    ctx.fillText(label, x, by - 8)
  })
}

export function renderProjectReelFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  slug: string,
  progress: number,
  options?: { isThumb?: boolean; showOverlayPill?: boolean },
) {
  const isThumb = Boolean(options?.isThumb)
  const showOverlayPill = options?.showOverlayPill ?? !isThumb
  const pal = getReelPalette(slug)
  const p = ((progress % 1) + 1) % 1

  drawBackdrop(ctx, width, height, pal, p, isThumb)

  switch (slug) {
    case 'novapryx':
      drawNovaPryxScene(ctx, width, height, p, isThumb, pal)
      break
    case 'ruview':
      drawRuViewScene(ctx, width, height, p, isThumb, pal)
      break
    case 'whykart':
      drawWhyKartScene(ctx, width, height, p, isThumb, pal)
      break
    case 'careconnect-ai':
      drawCareConnectScene(ctx, width, height, p, isThumb, pal)
      break
    case 'lung-cancer-detection':
      drawLungScene(ctx, width, height, p, isThumb, pal)
      break
    case 'pose-based-exercise-analysis':
      drawPoseScene(ctx, width, height, p, isThumb, pal)
      break
    case 'helmet-detection':
      drawHelmetScene(ctx, width, height, p, isThumb, pal)
      break
    default:
      drawNovaPryxScene(ctx, width, height, p, isThumb, pal)
  }

  if (showOverlayPill && !isThumb) {
    // Top-left live reel indicator pill
    ctx.fillStyle = 'rgba(7, 10, 20, 0.72)'
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.lineWidth = 1
    const pillW = Math.min(width * 0.64, width - 32)
    roundRectPath(ctx, 16, 14, pillW, 24, 999)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = pal.ok
    ctx.beginPath()
    ctx.arc(30, 26, 3.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#e2e8f0'
    ctx.textAlign = 'left'
    ctx.font = `600 ${Math.round(Math.max(10, width * 0.0165))}px monospace`
    ctx.fillText(`${pal.code} · ${pal.subtitle}`, 40, 30)
  }
}
