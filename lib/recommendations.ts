type Recommendation = {
  quote: string
  name: string
  role: string
  company: string
  url: string
}

// Add a verbatim quote only after the recommender approves publication.
// Use their public profile or a public link to the original recommendation.
export const recommendations: Recommendation[] = []
