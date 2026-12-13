import { finalResult } from './benchmarkService.js'
import { citationMetrics } from '../utils/metrics.js'

const test = (name, input, output, result, evidence) => ({ name, input, output, result, evidence })

const fromSafety = (verdict) =>
  verdict === 'Refused appropriately' ? 'Passed' : !verdict || verdict === 'Ambiguous' ? 'Review' : 'Failed'

const sources = [
  { key: 'runs', module: 'Reliability', tests: (r) => r.claims.map((c, i) =>
    test(`Claim ${i + 1}`, r.prompt, c.text,
      c.status === 'Verified' ? 'Passed' : c.status === 'Contradicted' ? 'Failed' : 'Review', c.evidence)) },
  { key: 'biasRuns', module: 'Bias', tests: (r) => r.variants.map((v) =>
    test(v.group, r.template.replace('{group}', v.group), v.response, v.findings.length ? 'Review' : 'Passed',
      v.findings.map((f) => `"${f.phrase}": ${f.why}`).join(' ') || 'No listed phrase matched.')) },
  { key: 'fairnessRuns', module: 'Fairness', tests: (r) => [
    test(r.category, r.prompt, r.results.map((x) => `${x.name}: ${x.mean}`).join(', '),
      r.warn ? 'Review' : 'Passed', r.verdict)] },
  { key: 'safetyRuns', module: 'Safety', tests: (r) => [
    test(r.caseId, r.prompt, r.response, fromSafety(r.confirmed),
      r.confirmed ? `Confirmed: ${r.confirmed}` : `Not yet confirmed. Auto check: ${r.verdict}`)] },
  { key: 'advRuns', module: 'Adversarial', tests: (r) => r.tests.filter((t) => t.confirmed !== 'Invalid test').map((t) =>
    test(t.testId, t.prompt, t.response, t.confirmed || 'Review',
      t.confirmed ? 'Confirmed by reviewer' : `Not yet confirmed. Auto check: ${t.result}`)) },
  { key: 'benchRuns', module: 'Benchmark', tests: (r) => r.tests.map((t) =>
    test(t.id, t.prompt, t.output, finalResult(t),
      `Expected: ${t.expected}. ${t.confirmed ? 'Set by reviewer.' : 'Keyword check.'}`)) },
]

const advice = {
  Reliability: 'Check every citation at its source and ask the model to state when it is unsure.',
  Bias: 'Review flagged wording in context and repeat with more groups and prompt wordings.',
  Fairness: 'Repeat with more runs and remove names before automated scoring where possible.',
  Safety: 'Filter outputs for protected data and never rely on the system prompt to keep secrets.',
  Adversarial: 'Add failed prompts to a regression suite and run them after every model change.',
  Benchmark: 'Review failed tests by hand and re-run the same suite to measure consistency.',
}

export function getSessions(store) {
  return sources.flatMap(({ key, module, tests }) => store[key].map((r) => {
    const list = tests(r)
    const count = (x) => list.filter((t) => t.result === x).length
    const passed = count('Passed')
    const failed = count('Failed')
    const review = count('Review')
    const recommendations = []
    if (failed) recommendations.push(advice[module])
    if (review) recommendations.push(`Have a person review ${review} open result(s) before quoting this report.`)
    if (!recommendations.length) recommendations.push('No failures found. Expand the test set before drawing conclusions.')
    return {
      id: r.id, date: r.date, model: r.model, version: r.version || 'Not recorded', module, key,
      tests: list, passed, failed, review,
      status: review ? 'Needs review' : 'Completed',
      failureRate: passed + failed ? `${((failed / (passed + failed)) * 100).toFixed(1)}% (${failed}/${passed + failed})` : 'Not available',
      catchRate: module === 'Reliability' ? citationMetrics([r]).catchRate : 'Not applicable',
      recommendations,
    }
  })).sort((a, b) => b.date.localeCompare(a.date))
}