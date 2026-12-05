export const regressionChecks = [
  { id: 'browse', name: 'Browse catalog', minutes: 2, coverage: 3 },
  { id: 'search', name: 'Search and filter', minutes: 3, coverage: 5 },
  { id: 'cart', name: 'Update cart', minutes: 4, coverage: 8 },
  { id: 'checkout', name: 'Complete checkout', minutes: 6, coverage: 12 },
  { id: 'gift', name: 'Verify gift mode', minutes: 5, coverage: 8 },
]

type Plan = { checks: typeof regressionChecks; minutes: number; coverage: number }

export function planRegressionChecks(budget: number): Plan {
  const empty: Plan = { checks: [], minutes: 0, coverage: 0 }
  const best = Array<Plan>(budget + 1).fill(empty)

  for (const check of regressionChecks) {
    // Work backward so each check can be selected at most once.
    for (let minutes = budget; minutes >= check.minutes; minutes--) {
      const previous = best[minutes - check.minutes]
      const current = best[minutes]
      const coverage = previous.coverage + check.coverage
      const duration = previous.minutes + check.minutes
      if (coverage > current.coverage || (coverage === current.coverage && duration < current.minutes)) {
        best[minutes] = { checks: [...previous.checks, check], minutes: duration, coverage }
      }
    }
  }

  return best[budget]
}

const scenarios = [
  { name: 'Empty budget', budget: 0, minutes: 0, coverage: 0, ids: [] },
  { name: 'Budget below the shortest check', budget: 1, minutes: 0, coverage: 0, ids: [] },
  { name: 'Two smaller checks beat checkout', budget: 7, minutes: 7, coverage: 13, ids: ['search', 'cart'] },
  { name: 'Equal coverage goes to the shorter plan', budget: 11, minutes: 10, coverage: 20, ids: ['cart', 'checkout'] },
  { name: 'Budget allows the full suite', budget: 20, minutes: 20, coverage: 36, ids: ['browse', 'search', 'cart', 'checkout', 'gift'] },
]

export function runPlannerChecks() {
  return scenarios.map(({ name, budget, minutes, coverage, ids }) => {
    const plan = planRegressionChecks(budget)
    const passed = plan.minutes === minutes && plan.coverage === coverage && plan.checks.map(({ id }) => id).join(',') === ids.join(',')
    return { name, passed }
  })
}
