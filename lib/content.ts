export const site = {
  name: 'Ansh Raj',
  location: 'Bengaluru, India',
  title: 'AI/ML Engineer',
  intro: 'I’m an early-career AI/ML engineer who ships full-stack apps and features powered by locally hosted language models.',
  description:
    'Ansh Raj builds full-stack software and works on applied AI, from adaptive recommendations to computer vision.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://ansh-raj-portfolio-vert.vercel.app',
  email: 'anshr8872@gmail.com',
  phone: '+91-8539996277',
  github: 'https://github.com/Anshraj77',
  linkedin: 'https://www.linkedin.com/in/ansh-raj-953672244/',
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || '{{TODO: Cal.com or Calendly booking URL}}',
}

export const education = {
  degree: 'B.Tech in Computer Science & Engineering (Machine Learning)',
  school: 'Centurion University of Technology and Management, Bhubaneswar',
  period: '2022–2026',
  cgpa: '8.53',
}

export type ProjectPreview = {
  slug: string
  title: string
  eyebrow: string
  summary: string
  cover: string
  coverAlt: string
  coverLabel: string
  tags: string[]
  tech: string[]
  github?: string
  liveUrl?: string
  featured?: boolean
  media?: { type: 'gif' | 'video' | 'screenshot'; src: string; label: string; description?: string }
}

export type Project = ProjectPreview & {
  resumeSummary?: string
  problem: string
  role: string
  approach: string[]
  outcome: string
  learned: string
  flow: string[]
  metrics?: { label: string; value: string; context?: string }[]
  nextStep?: string
}

export const helmetDetection: Project = {
  slug: 'helmet-detection',
  title: 'Motorcycle Helmet & Plate Detection',
  eyebrow: 'Road safety · YOLOv8 + ANPR',
  summary: 'A computer vision pipeline that detects motorcyclists without helmets on public roads and extracts their license number plate for direct rider lookup.',
  cover: '/motorcycle-helmet-detection-cover.webp',
  coverAlt: 'Detection box around the bare head of a motorcycle rider and front number plate zone, with a helmeted rider in the next lane',
  coverLabel: 'Traffic camera & ANPR',
  tags: ['Machine Learning'],
  tech: ['YOLOv8', 'OpenCV', 'License Plate Detection (ANPR)'],
  problem: 'Identify motorcyclists riding without helmets in public-road traffic imagery and automatically localize the vehicle number plate to trace the rider directly.',
  role: '{{TODO: Motorcycle Helmet Detection scope and training setup}}',
  approach: [
    'Run YOLOv8 object detection to distinguish unhelmeted riders from helmeted riders across traffic camera frames.',
    'Crop the flagged violation motorcycle region and localize the vehicle number plate for direct driver identification and citation lookup.',
  ],
  outcome: '{{TODO: Motorcycle Helmet Detection precision, recall and mAP on a labelled test set}}',
  metrics: [{ label: 'Held-out test set', value: '{{TODO: Motorcycle Helmet Detection test set size and evaluation results}}' }],
  learned: '{{TODO: Motorcycle Helmet Detection representative model errors and what you changed}}',
  nextStep: 'Evaluate errors separately for low-light scenes, distant riders and partially obscured heads or plates.',
  flow: ['Road camera feed', 'Detect helmetless rider', 'Localize number plate', 'Flag citation record'],
}

export const projects: Project[] = [
  {
    slug: 'novapryx',
    title: 'NovaPryx',
    featured: true,
    eyebrow: 'AI workflow automation · Full-stack',
    summary: 'An AI-powered lead qualification and durable workflow automation platform designed to make business actions explainable, reviewable, and traceable.',
    cover: '/novapryx-cover.svg',
    coverAlt: 'NovaPryx pipeline showing 0–100 lead scoring, LangGraph and Celery checkpoints, SHA-256 second-person approval, and consented Slack or SMTP dispatch',
    coverLabel: 'Workflow architecture',
    resumeSummary: 'Built a multi-tenant AI lead qualification and durable workflow automation platform using Next.js, FastAPI, LangGraph, Celery, PostgreSQL RLS, and Ollama/OpenAI.',
    tags: ['AI/LLM', 'Full Stack', 'Process/Documentation'],
    tech: ['Next.js', 'FastAPI', 'LangGraph', 'PostgreSQL', 'Celery', 'Redis', 'Ollama', 'Docker'],
    problem: 'Many AI demos can call a language model, but business teams need actions that are grounded in evidence, paused for human approval when risky, isolated per workspace, and safe against duplicate external side effects.',
    role: 'I architected and built the platform across the Next.js frontend, FastAPI backend, LangGraph and Celery durable workflow runtime, PostgreSQL Row-Level Security policies, and OpenAI/Ollama provider adapters.',
    approach: [
      'Implemented deterministic 0–100 lead scoring (Fit 40 + Budget 25 + Timing 20 + Specificity 15) with optional structured quote extraction through OpenAI or Ollama.',
      'Built versioned JSON workflows backed by LangGraph PostgreSQL checkpoints, Celery worker recovery, draft revisions, and second-person approval bound to SHA-256 snapshot digests.',
      'Enforced two-layer tenant isolation with FastAPI RBAC and PostgreSQL Row-Level Security, alongside Argon2id auth, CSRF checks, HMAC-SHA256 webhook intake, and Fernet-encrypted API credentials.',
      'Added an idempotent outbox for Slack and SMTP delivery, a Support case triage dashboard, and a public synthetic scoring walkthrough at /demo.',
    ],
    outcome: 'Verified live locally across Docker Compose, PostgreSQL RLS isolation, Celery worker restart recovery, and Ollama streaming; deployed the frontend and public /demo walkthrough on Vercel with a FastAPI backend on Render and Neon PostgreSQL.',
    metrics: [
      { label: 'Deterministic lead scoring', value: '0–100', context: 'Fit 40 + Budget 25 + Timing 20 + Specificity 15' },
      { label: 'Support triage dataset', value: '100 cases', context: 'Loaded on live Vercel-to-Render API without duplicates' },
      { label: 'Backend test suite', value: '21 tests', context: 'PostgreSQL isolation, approvals, and replay recovery' },
    ],
    learned: 'Separating LLM evidence extraction from deterministic scoring rules and binding human approvals to SHA-256 payload digests keeps automated workflows auditable and safe to replay.',
    nextStep: 'Verify live Slack delivery against a dedicated test workspace and expand live provider evaluation benchmarks.',
    github: 'https://github.com/Anshraj77/NovaPryx',
    liveUrl: 'https://novapryx.vercel.app/',
    flow: ['Intake & score leads', 'LangGraph + Celery run', 'Second-person approval', 'Consented Slack / SMTP'],
  },
  {
    slug: 'ruview',
    title: 'RuView',
    eyebrow: 'WiFi sensing · Android',
    summary: 'A WiFi-sensing platform with an Android app.',
    cover: '/projects-planet.webp',
    coverAlt: '',
    coverLabel: 'Concept artwork',
    tags: ['Machine Learning', 'Full Stack'],
    tech: ['WiFi sensing', 'Android'],
    problem: 'RuView explores using WiFi signals to sense activity and show useful information in an Android app. {{TODO: RuView sensing task and intended users}}',
    role: '{{TODO: RuView components you built and your role}}',
    approach: ['{{TODO: RuView hardware, signal processing and sensing model}}', '{{TODO: RuView service-to-Android integration}}'],
    outcome: '{{TODO: RuView verified implementation status and evaluation outcome}}',
    learned: '{{TODO: RuView engineering challenge, trade-off and lesson}}',
    flow: ['WiFi signals', 'Sensing platform', 'Android app'],
    metrics: [{ label: 'Evaluation', value: '{{TODO: RuView evaluation metric, measured value and test conditions}}' }],
    nextStep: '{{TODO: RuView next engineering milestone}}',
  },
  {
    slug: 'whykart',
    title: 'WhyKart',
    eyebrow: 'Full-stack e-commerce demo',
    summary: 'A storefront with an adaptive product feed, recommendations shoppers can understand and adjust, and simulated checkout.',
    cover: '/whykart-cover.webp',
    coverAlt: 'WhyKart storefront showing the search bar, shopping collections and product catalog',
    coverLabel: 'Live storefront',
    media: {
      type: 'gif',
      src: '/whykart-feed-demo.gif',
      label: 'Watch the feed update',
      description: 'In a fresh demo session, Studio Headphones Mini ranked first. After browsing four electronics products, the iPhone 17 moved to the first spot.',
    },
    resumeSummary: 'Built and deployed an adaptive storefront with explainable rankings, shopper preference controls, and a simulated checkout.',
    tags: ['Full Stack', 'Process/Documentation'],
    tech: ['React', 'TypeScript', 'Python', 'Flask', 'PostgreSQL', 'Redis Streams', 'Docker Compose'],
    problem: 'Shoppers need a way to understand why a product appears and control which browsing activity shapes their recommendations.',
    role: 'I built the demo storefront, its API and event processing, and the shopper controls that connect browsing activity to the feed.',
    approach: [
      'Built product search, a cart, and a simulated checkout with order confirmation.',
      'Used Redis Streams for browsing events and PostgreSQL for the catalog and durable state. The ranking service records the signals behind each recommendation.',
      'Added controls for interest weights and a separate gift mode so gift browsing stays out of the main recommendation profile.',
      'Added automated checks for ranking and shopper controls and prepared a Docker Compose hosting configuration for a fictional catalog.',
    ],
    outcome: 'In a test fixture, three electronics views moved an electronics product to the top of the feed. Separate fixtures checked that gift activity stays out of the regular profile.',
    metrics: [{ label: 'Electronics views before an electronics product ranked first', value: '3', context: 'Automated ranking fixture' }],
    learned: 'Explanations are easier to verify when the ranker records the exact signals it used to serve each item.',
    nextStep: 'Evaluate recommendation quality on a wider set of browsing sessions and check how quickly the feed adapts to new interests.',
    github: 'https://github.com/Anshraj77/WhyKart',
    liveUrl: 'https://why-kart.vercel.app/',
    flow: ['Capture browsing activity', 'Process eligible events', 'Rank products', 'Explain the feed'],
  },
  {
    slug: 'careconnect-ai',
    title: 'CareConnect AI',
    eyebrow: 'AI-powered healthcare application',
    summary:
      'A healthcare app workflow that brings locally hosted LLM capabilities into an Android experience.',
    cover: '/careconnect-cover.webp',
    coverAlt: 'Concept art of a smartphone beside a violet medical cross',
    coverLabel: 'Concept illustration',
    tags: ['AI/LLM', 'Full Stack', 'Process/Documentation'],
    tech: ['Python', 'Java', 'Android Studio', 'Ollama', 'REST APIs', 'LLMs'],
    problem:
      'Healthcare app workflows needed AI-assisted features that could be evaluated against product requirements and connected reliably to the app.',
    role:
      'I contributed to the AI integration, input validation, backend response handling, process flows and technical documentation.',
    approach: [
      'Mapped app inputs, validation checks, model calls and response states before implementation.',
      'Integrated locally hosted LLMs through Ollama REST APIs and evaluated Llama 3.2, Qwen, Gemma and Nemotron against app needs.',
      'Worked on preprocessing and validation pipelines, and supported QLoRA fine-tuning experiments through dataset preparation and model evaluation.',
      'Explored computer-vision and pose-estimation workflows for posture analysis, movement tracking and fall detection with the team.',
    ],
    outcome:
      'Created documented, testable paths between app inputs, locally hosted models and user-facing responses.',
    metrics: [
      { label: 'Local LLM families assessed', value: '4', context: 'Llama 3.2, Qwen, Gemma and Nemotron' },
      { label: 'Quality or latency evaluation', value: '{{TODO: CareConnect AI benchmark and test protocol}}' },
    ],
    learned:
      'I learned that a useful AI feature depends as much on validation, response states and clear handoffs as on the model choice.',
    nextStep: 'Build a repeatable evaluation suite for response quality, latency and handling invalid app inputs.',
    flow: ['Capture input', 'Validate & prepare', 'Call local LLM', 'Handle response'],
  },
  {
    slug: 'lung-cancer-detection',
    title: 'Lung Cancer Detection',
    eyebrow: 'CT image classification study',
    summary:
      'An academic study comparing SVM, Random Forest, KNN and CNN on 1,097 CT images.',
    cover: '/lung-ct-cover.webp',
    coverAlt: 'Illustrated chest CT slice with both lungs outlined and a sample region highlighted in violet',
    coverLabel: 'CT illustration',
    resumeSummary: 'Evaluated HOG and GLCM classifiers on 1,097 CT images and documented CNN results and image-level split limitations.',
    tags: ['Machine Learning', 'Process/Documentation'],
    tech: ['Python', 'OpenCV', 'Scikit-learn', 'CNN', 'SVM', 'Random Forest'],
    problem:
      'The project explored how feature extraction and different machine-learning approaches could be compared for CT scan classification.',
    role:
      'I worked across preprocessing, feature extraction, model comparison and documenting the classification workflow.',
    approach: [
      'Resized CT images to 128 × 128 pixels and grouped them by the dataset labels: normal, benign and malignant.',
      'Extracted HOG and GLCM features for SVM, Random Forest and KNN, then evaluated them on an image-level 80/20 split.',
      'Trained a CNN on normalized image pixels using a separate, stratified 80/20 image split.',
    ],
    outcome:
      'SVM reached 98.64% accuracy on the classical models’ 220-image test split. Random Forest reached 90.45% accuracy but only 38% recall for benign images, showing why class-level results matter.',
    learned:
      'For the next experiment I would group images by patient before splitting and reserve a separate test set for the final comparison.',
    nextStep: 'Re-run model comparisons with a patient-level split, fit preprocessing on training data and reserve an independent test set.',
    github: 'https://github.com/Anshraj77/Lung-Cancer-Detection-using-Machine-Learning-and-Deep-Learning-',
    flow: ['Prepare CT images', 'Build model inputs', 'Train classifiers', 'Review errors'],
  },
  {
    slug: 'pose-based-exercise-analysis',
    title: 'Pose-Based Exercise Analysis',
    eyebrow: 'Android computer vision prototype',
    summary: 'An Android camera prototype that tracks body landmarks and counts squat repetitions from knee angles.',
    cover: '/pose-analysis-cover.webp',
    coverAlt: 'Athlete in a squat with tracking points at the shoulder, hip, knee and ankle',
    coverLabel: 'Pose tracking illustration',
    tags: ['Machine Learning'],
    tech: ['Java', 'CameraX', 'ML Kit Pose Detection'],
    problem: 'A live camera preview needs to turn changing body positions into clear exercise feedback.',
    role: 'I prototyped the Android pose overlay and rules for interpreting movement from body landmarks.',
    approach: [
      'Capture live frames with CameraX and track body landmarks with ML Kit Pose Detection.',
      'Render a skeleton over the camera preview and calculate knee and shoulder angles.',
      'Track squat phases with angle thresholds and count a repetition when the user returns to standing.',
    ],
    outcome: 'The prototype shows joint angles and movement feedback while processing live camera frames.',
    learned: 'Joint-angle rules are easy to inspect, and reliable counting depends on keeping the relevant landmarks visible.',
    nextStep: 'Measure rep-count errors against annotated exercise clips from different camera positions.',
    flow: ['Read camera frames', 'Track landmarks', 'Calculate joint angles', 'Track movement phase'],
  },
  helmetDetection,
]

export const experiences = [
  {
    role: 'AI Engineer Intern',
    company: 'Intuitive Robotics',
    period: 'Apr–Sep 2026',
    bullets: [
      'Contributed to an AI-integrated healthcare app in Android Studio, including AI-assisted features and app workflows.',
      'Integrated locally hosted LLMs through Ollama REST APIs; evaluated Llama 3.2, Qwen, Gemma and Nemotron against app requirements.',
      'Worked on data preprocessing, validation pipelines and QLoRA fine-tuning experiments.',
      'Explored computer vision and pose estimation for posture analysis, movement tracking and fall detection; tested and debugged integrations with the team.',
    ],
  },
  {
    role: 'Full Stack Developer Intern',
    company: 'Fixify',
    period: 'Jul–Sep 2025',
    bullets: [
      'Built CRM and vendor-management features with React.js, Node.js and Flask.',
      'Gathered customer and vendor feedback, analysed workflows and translated findings into technical requirements and development tasks.',
      'Designed REST APIs and contributed to an n8n + Python automation that moved app data into Excel and Google Sheets as a team effort.',
      'Used Jira for task tracking, prioritisation and issue tracking; tested APIs and features; contributed to about a 20% API response-time improvement.',
    ],
  },
]

export const skills = [
  {
    name: 'Programming',
    items: ['Python', 'Java', 'JavaScript', 'SQL'],
    example: 'I used Python to build the WhyKart API and process storefront events.',
    source: { label: 'See the WhyKart case study', href: '/projects/whykart' },
  },
  {
    name: 'Project management',
    items: ['Project management', 'Project coordination & scheduling', 'Timeline tracking', 'Task priority & tracking', 'Issue tracking', 'Scope documentation', 'Weekly status updates', 'Stakeholder communication', 'Jira'],
    example: 'At Fixify, I used Jira to prioritize work, track issues, and keep development tasks visible.',
    source: { label: 'See my internship experience', href: '/#experience' },
  },
  {
    name: 'Business analysis',
    items: ['Requirement gathering', 'Workflow analysis', 'Process mapping', 'Process flow diagrams', 'Flowchart creation', 'CRM workflows', 'Process improvement', 'Technical documentation', 'User documentation & training material'],
    example: 'I turned customer and vendor feedback into CRM requirements and development tasks.',
    source: { label: 'Read how I turned feedback into tasks', href: '/notes/vendor-feedback-to-dev-tasks' },
  },
  {
    name: 'Development',
    items: ['React.js', 'Node.js', 'Flask', 'HTML', 'CSS', 'REST APIs', 'JSON', 'API integration'],
    example: 'I built a React storefront and Flask APIs for WhyKart’s adaptive shopping feed and demo checkout.',
    source: { label: 'See the WhyKart case study', href: '/projects/whykart' },
  },
  {
    name: 'AI & automation',
    items: ['LLMs', 'Ollama', 'QLoRA', 'Llama 3.2', 'Prompt engineering', 'n8n', 'Python automation'],
    example: 'I used Ollama REST APIs to evaluate four locally hosted language models for CareConnect AI.',
    source: { label: 'See the CareConnect AI case study', href: '/projects/careconnect-ai' },
  },
  {
    name: 'Execution',
    items: ['SDLC', 'Software testing', 'API testing', 'Debugging', 'Workflow validation', 'Progress tracking'],
    example: 'I tested APIs and CRM features at Fixify and added automated checks for WhyKart’s ranking and shopper controls.',
    source: { label: 'See WhyKart’s test results', href: '/projects/whykart#outcome' },
  },
  {
    name: 'Cloud & DevOps',
    items: ['Docker', 'Linux', 'Jenkins (conceptual)', 'CI/CD (foundational)', 'AWS (foundational)', 'Azure (foundational)'],
    example: 'I prepared a Docker Compose hosting configuration for WhyKart’s public demo.',
    source: { label: 'See the WhyKart case study', href: '/projects/whykart' },
  },
]

export const certifications = [
  { title: 'Agentic AI Foundations Associate', issuer: 'Oracle', year: '2026', verifyUrl: '{{TODO: Oracle credential verification URL}}' },
  { title: 'Artificial Intelligence', issuer: 'Infosys Springboard', year: '{{TODO: Infosys Springboard completion year}}', verifyUrl: '{{TODO: Infosys Springboard credential verification URL}}' },
  { title: 'SQL Essential Training', issuer: 'LinkedIn Learning', year: '{{TODO: LinkedIn Learning completion year}}', verifyUrl: '{{TODO: LinkedIn Learning credential verification URL}}' },
]

export const now = {
  building: '{{TODO: What you are currently building}}',
  learning: '{{TODO: What you are currently learning}}',
  work: 'Open to work in Bengaluru, India, and remote roles.',
}

export const recruiter = {
  availability: '{{TODO: Availability to join and notice period}}',
  roles: [
    { role: 'AI/ML Engineer', work: 'Compared four classifiers on 1,097 CT images and documented evaluation limitations.', evidence: 'Lung study results', href: '/projects/lung-cancer-detection#results-title' },
    { role: 'Applied AI Engineer', work: 'Integrated and evaluated locally hosted language models through Ollama REST APIs.', evidence: 'CareConnect AI', href: '/projects/careconnect-ai' },
    { role: 'Full-Stack Software Engineer', work: 'Built and deployed a storefront with explainable recommendations, shopper controls and simulated checkout.', evidence: 'WhyKart', href: '/projects/whykart' },
  ],
  skills: [
    ['Languages', 'Python, Java, TypeScript, JavaScript, SQL'],
    ['Software', 'React, Node.js, Flask, REST APIs, PostgreSQL, Redis Streams, Docker'],
    ['Applied AI', 'Ollama, QLoRA, ML Kit Pose Detection, OpenCV, scikit-learn, TensorFlow'],
    ['Testing and automation', 'API testing, Jira, n8n, Python automation'],
  ],
}

export const workSteps = [
  ['01', 'Gather requirements', 'I listen for the user need, constraints and the decisions that matter.'],
  ['02', 'Document scope & flows', 'I turn findings into clear requirements, process flows and handoffs.'],
  ['03', 'Build & test', 'I work through the implementation, validation and feedback loop.'],
  ['04', 'Track & report', 'I keep work visible with priorities, status updates and practical next steps.'],
]

export const notes = [
  {
    slug: 'ollama-local-llms',
    title: 'What I learned integrating local LLMs with Ollama',
    date: '2026',
    tags: ['Ollama', 'LLMs'],
    summary: 'A practical note on making model calls fit an app workflow, from input validation to response handling.',
  },
  {
    slug: 'vendor-feedback-to-dev-tasks',
    title: 'Turning vendor feedback into clear development tasks',
    date: '2025',
    tags: ['CRM', 'Workflows'],
    summary: 'How I approached the handoff from customer and vendor workflow feedback to work a development team could act on.',
  },
  { slug: 'qlora-fine-tuning', title: 'Fine-tuning with QLoRA: what worked and what didn’t', date: 'Draft', tags: ['QLoRA', 'LLMs'], summary: 'How I would check data quality, compare against a baseline and record failures in a QLoRA experiment.' },
  { slug: 'yolov8-helmet-detector', title: 'Training a YOLOv8 helmet detector: data, metrics, mistakes', date: 'Draft', tags: ['YOLOv8', 'Computer vision'], summary: 'An evaluation checklist for detecting helmetless riders in road imagery.' },
  { slug: 'ml-kit-squat-counting', title: 'Counting squats with ML Kit pose landmarks: angle thresholds and edge cases', date: 'Draft', tags: ['Android', 'ML Kit'], summary: 'How two knee-angle thresholds turn live pose landmarks into a repetition counter.' },
]
