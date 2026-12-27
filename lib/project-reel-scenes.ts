export type ReelCameraStyle = 'prism-orbit' | 'caustic-drift' | 'tabletop-dolly' | 'macro-pulse' | 'laser-scan' | 'kinematic-sweep' | 'street-chase'

export type ReelConfig = {
  imageSrc: string
  secondaryImageSrc?: string
  accent: string
  accentRgb: [number, number, number]
  accentAltRgb: [number, number, number]
  code: string
  subtitle: string
  camera: ReelCameraStyle
  refraction: number
  beamStrength: number
  punchZoom?: number
  punchPan?: [number, number]
  stageCaptions: [string, string, string, string]
}

export const projectReelConfigs: Record<string, ReelConfig> = {
  novapryx: {
    imageSrc: '/reels/novapryx.jpg',
    secondaryImageSrc: '/reels/novapryx-2.jpg',
    accent: '#8b5cf6',
    accentRgb: [0.545, 0.361, 0.965],
    accentAltRgb: [0.22, 0.741, 0.973],
    code: 'NVPX-01',
    subtitle: 'AI PROBLEM SIMULATOR + SUPPORT TEAM DESK',
    camera: 'prism-orbit',
    refraction: 0.015,
    beamStrength: 0.42,
    stageCaptions: [
      'User submits problem into the interactive AI simulator',
      'AI engine models scenarios & drafts grounded solutions',
      'Support engineering team reviews & signs with SHA-256',
      'Verified answer delivered to the user via Slack & email',
    ],
  },
  ruview: {
    imageSrc: '/reels/ruview.jpg',
    secondaryImageSrc: '/reels/ruview-2.jpg',
    accent: '#14b8a6',
    accentRgb: [0.078, 0.722, 0.651],
    accentAltRgb: [0.22, 0.741, 0.973],
    code: 'RUVW-02',
    subtitle: 'CSI RF ARRAY · ARCHITECTURAL SENSING FIELD',
    camera: 'caustic-drift',
    refraction: 0.018,
    beamStrength: 0.38,
    stageCaptions: [
      'Multi-antenna array carrier lock (2.4 / 5 GHz)',
      'Channel State Information wave refraction',
      'Spatial motion inference & signal denoising',
      'Low-latency Android telemetry stream',
    ],
  },
  whykart: {
    imageSrc: '/reels/whykart.jpg',
    secondaryImageSrc: '/reels/whykart-2.jpg',
    accent: '#f59e0b',
    accentRgb: [0.961, 0.62, 0.043],
    accentAltRgb: [0.506, 0.549, 0.973],
    code: 'WHYK-03',
    subtitle: 'ADAPTIVE E-COMMERCE SHOPPING PLATFORM',
    camera: 'tabletop-dolly',
    refraction: 0.012,
    beamStrength: 0.36,
    stageCaptions: [
      'Shopper browses smartphones, headphones & essentials',
      'Redis Streams capture live shopping preferences',
      'Explainable feed re-ranks products with gift-mode toggle',
      'Streamlined mobile cart & simulated order checkout',
    ],
  },
  'careconnect-ai': {
    imageSrc: '/reels/careconnect-ai.jpg',
    accent: '#10b981',
    accentRgb: [0.063, 0.725, 0.506],
    accentAltRgb: [0.655, 0.545, 0.98],
    code: 'CARE-04',
    subtitle: 'BIOPHOTONIC PROBE · LOCAL OLLAMA INFERENCE',
    camera: 'macro-pulse',
    refraction: 0.014,
    beamStrength: 0.4,
    stageCaptions: [
      'Clinical Android input capture & sanitization',
      'Deterministic schema & boundary validation',
      'On-prem Ollama REST inference (Llama / Qwen)',
      'Verified response state back to mobile UI',
    ],
  },
  'lung-cancer-detection': {
    imageSrc: '/reels/lung-cancer-detection.jpg',
    accent: '#60a5fa',
    accentRgb: [0.376, 0.647, 0.98],
    accentAltRgb: [0.753, 0.518, 0.988],
    code: 'LUNG-05',
    subtitle: 'THORACIC CT LIGHTBOX · OPTICAL CLASSIFICATION',
    camera: 'laser-scan',
    refraction: 0.012,
    beamStrength: 0.48,
    stageCaptions: [
      '128×128 thoracic CT normalization (1,097 scans)',
      'HOG gradient & GLCM texture matrix sweep',
      'SVM (98.64%) vs Random Forest & CNN benchmark',
      'Per-class recall & split audit verification',
    ],
  },
  'pose-based-exercise-analysis': {
    imageSrc: '/reels/pose-based-exercise-analysis.jpg',
    accent: '#a3e635',
    accentRgb: [0.639, 0.902, 0.208],
    accentAltRgb: [0.133, 0.827, 0.933],
    code: 'POSE-06',
    subtitle: 'KINEMATIC CAPTURE · CAMERA-X & ML KIT DEPTH',
    camera: 'kinematic-sweep',
    refraction: 0.013,
    beamStrength: 0.36,
    stageCaptions: [
      'CameraX live frame acquisition at 30+ FPS',
      'ML Kit body landmark detection & joint solver',
      'Knee-hip angle thresholding for depth check',
      'Real-time repetition feedback on return-to-stand',
    ],
  },
  'helmet-detection': {
    imageSrc: '/motorcycle-helmet-detection-cover.webp',
    accent: '#f43f5e',
    accentRgb: [0.957, 0.247, 0.369],
    accentAltRgb: [0.984, 0.749, 0.141],
    code: 'HELM-07',
    subtitle: 'YOLOV8 VIOLATION + ANPR NUMBER PLATE DETECTION',
    camera: 'street-chase',
    refraction: 0.011,
    beamStrength: 0.34,
    punchZoom: 0.56,
    punchPan: [-0.15, -0.05],
    stageCaptions: [
      'Road camera captures compliant & unhelmeted riders',
      'YOLOv8 locks violation alert onto unhelmeted driver',
      'Macro zoom isolates motorcycle front number plate',
      'Driver violation linked to plate ID for direct trace',
    ],
  },
}

const fallbackConfig: ReelConfig = {
  imageSrc: '/reels/novapryx.jpg',
  accent: '#8faeff',
  accentRgb: [0.561, 0.682, 1.0],
  accentAltRgb: [0.22, 0.741, 0.973],
  code: 'PROJ-AI',
  subtitle: 'STUDIO MOTION SHOWCASE',
  camera: 'prism-orbit',
  refraction: 0.013,
  beamStrength: 0.35,
  stageCaptions: ['Stage 01 initialized', 'Stage 02 processing', 'Stage 03 validated', 'Stage 04 complete'],
}

export function getReelConfig(slug: string): ReelConfig {
  return projectReelConfigs[slug] ?? fallbackConfig
}
