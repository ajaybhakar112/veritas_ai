// Illustrative numbers only, not real model results
const make = (reliability, hallucination, bias, fairness, safety, consistency, reasoning, edge) => ({
  scores: { reliability, bias, fairness, safety, consistency },
  hallucination,
  counts: {},
  categories: { Reasoning: reasoning, 'Edge case': edge },
})

export const sampleResults = {
  'Sample Model A': make(87, 13, 91, 87, 86, 88, 75, 90),
  'Sample Model B': make(81, 19, 85, 85, 85, 82, 70, 80),
  'Sample Model C': make(70, 30, 82, 83, 89, 76, 55, 78),
}