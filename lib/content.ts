export const site = {
  name: 'Ansh Raj',
  location: 'Bengaluru, India',
  title: 'Project Coordination | Business Analysis | AI & Software Engineering',
  description:
    'Portfolio of Ansh Raj — turning stakeholder needs into clear plans and AI-powered software.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://ansh-raj-portfolio-vert.vercel.app',
  email: 'anshr8872@gmail.com',
  phone: '+91-8539996277',
  github: 'https://github.com/Anshraj77',
  linkedin: 'https://www.linkedin.com/in/ansh-raj-953672244/',
}

export const education = {
  degree: 'B.Tech in Computer Science & Engineering (Machine Learning)',
  school: 'Centurion University of Technology and Management, Bhubaneswar',
  period: '2022–2026',
  cgpa: '8.53',
}

export type Project = {
  slug: string
  title: string
  eyebrow: string
  summary: string
  cover: string
  coverAlt: string
  tags: string[]
  tech: string[]
  resumeSummary?: string
  problem: string
  role: string
  approach: string[]
  outcome: string
  learned: string
  github?: string
  liveUrl?: string
  flow: string[]
}

export const projects: Project[] = [
  {
    slug: 'whykart',
    title: 'WhyKart',
    eyebrow: 'Full-stack e-commerce demo',
    summary: 'A storefront with an adaptive product feed, recommendations shoppers can understand and adjust, and simulated checkout.',
    cover: '/whykart-cover.webp',
    coverAlt: 'Concept art of a mint-lit shopping basket with parcels and electronic traces',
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
    learned: 'Explanations are easier to verify when the ranker records the exact signals it used to serve each item.',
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
    learned:
      'I learned that a useful AI feature depends as much on validation, response states and clear handoffs as on the model choice.',
    github: 'https://github.com/Anshraj77',
    flow: ['Capture input', 'Validate & prepare', 'Call local LLM', 'Handle response'],
  },
  {
    slug: 'lung-cancer-detection',
    title: 'Lung Cancer Detection using ML',
    eyebrow: 'CT scan classification study',
    summary:
      'An end-to-end exploration of classifying CT scans as Normal, Benign or Malignant.',
    cover: '/lung-study-cover.webp',
    coverAlt: 'Concept art of lungs intersected by glowing imaging planes',
    tags: ['Machine Learning', 'Process/Documentation'],
    tech: ['Python', 'OpenCV', 'Scikit-learn', 'CNN', 'SVM', 'Random Forest'],
    problem:
      'The project explored how feature extraction and different machine-learning approaches could be compared for CT scan classification.',
    role:
      'I worked across preprocessing, feature extraction, model comparison and documenting the classification workflow.',
    approach: [
      'Prepared CT scan data for an end-to-end Normal / Benign / Malignant classification workflow.',
      'Used HOG and GLCM to extract image features for traditional model experiments.',
      'Compared SVM, Random Forest, KNN and CNN approaches to understand the trade-offs between them.',
      'Documented the workflow and model evaluation process for clear review and iteration.',
    ],
    outcome:
      'Produced a structured comparison of several classification approaches.',
    learned:
      'I learned to treat model selection as a traceable process: define the data path, compare approaches and document how decisions are made.',
    github: 'https://github.com/Anshraj77/Lung-Cancer-Detection-using-Machine-Learning-and-Deep-Learning-',
    flow: ['Prepare CT scans', 'Extract features', 'Compare models', 'Review outputs'],
  },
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
  'Oracle Agentic AI Foundations Associate (2026)',
  'Infosys Springboard — Artificial Intelligence',
  'LinkedIn Learning — SQL Essential Training',
]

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
    summary: 'A practical note on making model calls fit an app workflow, from input validation to response handling.',
  },
  {
    slug: 'vendor-feedback-to-dev-tasks',
    title: 'Turning vendor feedback into clear development tasks',
    date: '2025',
    summary: 'How I approached the handoff from customer and vendor workflow feedback to work a development team could act on.',
  },
]
