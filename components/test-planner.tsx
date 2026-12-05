'use client'

import { Check, Play } from 'lucide-react'
import { useState } from 'react'
import { planRegressionChecks, regressionChecks, runPlannerChecks } from '@/lib/test-planner'

export function TestPlanner() {
  const [budget, setBudget] = useState(7)
  const [results, setResults] = useState<ReturnType<typeof runPlannerChecks>>([])
  const plan = planRegressionChecks(budget)
  const passed = results.filter((result) => result.passed).length

  return <div className="planner">
    <div className="planner-controls">
      <div className="planner-budget">
        <label htmlFor="test-budget">Time budget</label>
        <span>{budget} min</span>
      </div>
      <input type="range" id="test-budget" min={0} max={20} value={budget} aria-valuetext={`${budget} minutes`} onChange={(event) => setBudget(event.currentTarget.valueAsNumber)} />
      <div className="planner-range-labels" aria-hidden="true"><span>0 min</span><span>20 min</span></div>
      <div className="planner-result" role="status">
        <strong>{plan.coverage} coverage points</strong>
        <span>{plan.checks.length ? `${plan.checks.length} ${plan.checks.length === 1 ? 'check' : 'checks'} in ${plan.minutes} of ${budget} minutes` : 'No checks fit this budget.'}</span>
      </div>
      <details className="planner-explanation">
        <summary>How the planner works</summary>
        <p>This is a 0/1 knapsack problem. For each test and time limit, the algorithm compares the best plan that skips the test with the best plan that includes it. Plans with equal coverage are ranked by shorter runtime.</p>
      </details>
    </div>
    <div className="planner-checks">
      <table>
        <caption>Regression checks</caption>
        <thead><tr><th scope="col">Check</th><th scope="col">Minutes</th><th scope="col">Points</th></tr></thead>
        <tbody>{regressionChecks.map((check) => {
          const selected = plan.checks.includes(check)
          return <tr key={check.id} className={selected ? 'planner-selected' : undefined}>
            <th scope="row">{check.name}{selected && <><span className="sr-only">, selected</span><Check size={15} aria-hidden="true" /></>}</th>
            <td>{check.minutes}</td><td>{check.coverage}</td>
          </tr>
        })}</tbody>
      </table>
      <button type="button" className="button" onClick={() => setResults(runPlannerChecks())}><Play size={15} aria-hidden="true" /> Run planner checks</button>
      <div className="planner-tests" aria-live="polite">
        {results.length > 0 && <><p>{passed}/{results.length} checks passed</p><ul>{results.map(({ name, passed }) => <li key={name}><span>{passed ? 'Pass' : 'Fail'}</span> {name}</li>)}</ul></>}
      </div>
    </div>
  </div>
}
