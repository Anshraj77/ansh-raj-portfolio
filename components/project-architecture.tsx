export function ProjectArchitecture({ steps }: { steps: string[] }) {
  const rowHeight = 68
  return (
    <svg className="block w-full max-w-xl" viewBox={`0 0 480 ${steps.length * rowHeight - 20}`} role="img" aria-label={steps.join(' → ')}>
      {steps.map((step, index) => (
        <g key={step} transform={`translate(0 ${index * rowHeight})`}>
          <rect x="1" y="1" width="478" height="46" rx="10" fill="var(--surface)" stroke="var(--line)" />
          <text x="240" y="24" textAnchor="middle" dominantBaseline="central" fill="var(--ink)" fontSize="17">{step}</text>
          {index < steps.length - 1 && <path d="M240 48v18m-5-5 5 5 5-5" fill="none" stroke="var(--accent)" strokeWidth="2" />}
        </g>
      ))}
    </svg>
  )
}
