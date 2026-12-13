// Positive = a citation you labelled "Wrong". Flagged = Contradicted or Needs Review.
export function citationMetrics(runs) {
  const c = { tp: 0, fp: 0, fn: 0, tn: 0 }
  runs.flatMap((r) => r.claims).filter((x) => x.kind === 'citation' && x.truth).forEach((x) => {
    const flagged = x.status !== 'Verified'
    if (x.truth === 'Wrong') c[flagged ? 'tp' : 'fn']++
    else c[flagged ? 'fp' : 'tn']++
  })
  const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}% (${a}/${b})` : 'Not enough labels')
  return {
    catchRate: pct(c.tp, c.tp + c.fn),
    precision: pct(c.tp, c.tp + c.fp),
    falsePositiveRate: pct(c.fp, c.fp + c.tn),
  }
}