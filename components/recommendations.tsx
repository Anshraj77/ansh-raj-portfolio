import { recommendations } from '@/lib/recommendations'

export function Recommendations() {
  if (recommendations.length === 0) return null
  return (
    <section className="section border-t border-line" aria-labelledby="recommendations-title">
      <div className="container">
        <div className="section-heading"><h2 id="recommendations-title" className="display">Recommendations</h2></div>
        <ul className="notes-grid">
          {recommendations.map(({ quote, name, role, company, url }) => (
            <li className="note-card" key={`${name}-${url}`}>
              <figure>
                <blockquote><p>{quote}</p></blockquote>
                <figcaption className="mt-2"><a className="inline-link" href={url}>{name}</a> · {role} at {company}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
