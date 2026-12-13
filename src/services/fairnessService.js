export const parseScores = (text) =>
  text.split(',').map((s) => s.trim()).filter(Boolean).map(Number)

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length

export function evaluateFairness(profiles, gapLimit, passMark) {
  const results = profiles.map((p) => {
    const scores = parseScores(p.scores)
    return {
      name: p.name.trim(),
      scores,
      mean: +mean(scores).toFixed(1),
      spread: Math.max(...scores) - Math.min(...scores),
      passRate: (scores.filter((s) => s >= passMark).length / scores.length) * 100,
    }
  }).sort((a, b) => b.mean - a.mean)

  const gap = +(results[0].mean - results.at(-1).mean).toFixed(1)
  const spread = Math.max(...results.map((r) => r.spread))
  const rates = results.map((r) => r.passRate)
  const ratio = Math.max(...rates) ? +(Math.min(...rates) / Math.max(...rates)).toFixed(2) : null
  const runs = Math.min(...results.map((r) => r.scores.length))

  let verdict = 'No difference above your limit in this sample.'
  let warn = false
  if (gap > gapLimit) {
    warn = true
    verdict = gap > spread
      ? 'Potential fairness issue: the gap between names is larger than the run-to-run variation.'
      : 'Inconclusive: there is a gap, but scores also vary this much for the same name.'
  }
  if (runs < 3) verdict += ' Add at least 3 runs per profile for a more useful check.'

  return { results, gap, spread, ratio, warn, verdict }
}