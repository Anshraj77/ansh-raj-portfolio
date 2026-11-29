export const site = {
  name: 'Ansh Raj',
  location: 'Bengaluru, India',
  title: 'Project Coordination | Business Analysis | AI & Software Engineering',
  description:
    'Portfolio of Ansh Raj — turning stakeholder needs into clear plans and AI-powered software.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://anshraj.dev',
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
  artworkDescription: string
  tags: string[]
  tech: string[]
  problem: string
  role: string
  approach: string[]
  outcome: string
  learned: string
  github: string
  flow: string[]
}

export const projects: Project[] = [
  {
    slug: 'careconnect-ai',
    title: 'CareConnect AI',
    eyebrow: 'AI-powered healthcare application',
    summary:
      'A healthcare app workflow that brings locally hosted LLM capabilities into an Android experience.',
    cover: '/careconnect-cover.webp',
    artworkDescription: 'Concept illustration of a purple Android phone next to a translucent medical cross',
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
    artworkDescription: 'Concept illustration of translucent lungs divided by orange imaging planes',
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
    github: 'https://github.com/Anshraj77',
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
  { name: 'Programming', items: ['Python', 'Java', 'JavaScript', 'SQL'] },
  {
    name: 'Project management',
    items: ['Project management', 'Project coordination & scheduling', 'Timeline tracking', 'Task priority & tracking', 'Issue tracking', 'Scope documentation', 'Weekly status updates', 'Stakeholder communication', 'Jira'],
  },
  {
    name: 'Business analysis',
    items: ['Requirement gathering', 'Workflow analysis', 'Process mapping', 'Process flow diagrams', 'Flowchart creation', 'CRM workflows', 'Process improvement', 'Technical documentation', 'User documentation & training material'],
  },
  { name: 'Development', items: ['React.js', 'Node.js', 'Flask', 'HTML', 'CSS', 'REST APIs', 'JSON', 'API integration'] },
  { name: 'AI & automation', items: ['LLMs', 'Ollama', 'QLoRA', 'Llama 3.2', 'Prompt engineering', 'n8n', 'Python automation'] },
  { name: 'Execution', items: ['SDLC', 'Software testing', 'API testing', 'Debugging', 'Workflow validation', 'Progress tracking'] },
  { name: 'Cloud & DevOps', items: ['Docker', 'Linux', 'Jenkins (conceptual)', 'CI/CD (foundational)', 'AWS (foundational)', 'Azure (foundational)'] },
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
