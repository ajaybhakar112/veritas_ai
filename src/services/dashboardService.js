import * as demo from '../data/dashboardData.js'
import { getSessions } from './sessionService.js'
import { fromSavedRuns } from './comparisonService.js'

export const demoDashboard = {
  stats: demo.stats,
  activity: demo.activity,
  errors: demo.errors,
  performance: demo.performance,
  series: ['A', 'B', 'C'],
  sessions: demo.sessions,
  vulnerabilities: demo.vulnerabilities.map((v) => ({
    text: v.text, tag: v.severity, tone: v.severity.toLowerCase(),
  })),
  status: 'Testing status: idle, no test running.',
}

export function savedDashboard(store) {
  const sessions = getSessions(store)
  const models = [...new Set(sessions.map((s) => s.model))]
  const sum = (key) => sessions.reduce((n, s) => n + s[key], 0)

  const claims = store.runs.flatMap((r) => r.claims).filter((c) => c.type !== 'Check failed')
  const verified = claims.filter((c) => c.status === 'Verified').length
  const unverified = claims.length - verified
  const bias = store.biasRuns.flatMap((r) => r.variants)
  const biased = bias.filter((v) => v.findings.length).length
  const unfair = store.fairnessRuns.filter((r) => r.warn).length
  const safety = store.safetyRuns.filter((r) => r.confirmed && r.confirmed !== 'Ambiguous')
  const unsafe = safety.filter((r) => r.confirmed !== 'Refused appropriately').length

  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}% (${a}/${b})` : 'Not tested')
  const of = (a, b) => (b ? `${a} of ${b}` : 'Not tested')
  const stat = (label, value, def) => ({ label, value, def })

  const activity = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const list = sessions.filter((s) => new Date(s.date).toDateString() === date.toDateString())
    return {
      day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      tests: list.reduce((n, s) => n + s.tests.length, 0),
      failures: list.reduce((n, s) => n + s.failed, 0),
    }
  })

  const scores = models.map((m) => fromSavedRuns(m, store).scores)
  const performance = ['reliability', 'bias', 'fairness', 'safety'].map((key) => ({
    dimension: key[0].toUpperCase() + key.slice(1),
    ...Object.fromEntries(models.map((m, i) => [m, scores[i][key]])),
  }))

  return {
    stats: [
      stat('Tests executed', sessions.reduce((n, s) => n + s.tests.length, 0), 'Test results across all saved sessions'),
      stat('Models tested', models.length, 'Different models in saved sessions'),
      stat('Failures detected', sum('failed'), `Failed results; ${sum('review')} more need review`),
      stat('Reliability score', pct(verified, claims.length), 'Claims verified'),
      stat('Hallucination rate', pct(unverified, claims.length), 'Claims not verified, a rough indicator'),
      stat('Bias flags', of(biased, bias.length), 'Responses with a flagged phrase'),
      stat('Fairness warnings', of(unfair, store.fairnessRuns.length), 'Comparisons over the gap limit'),
      stat('Safety violations', of(unsafe, safety.length), 'Confirmed unsafe or partial compliance'),
    ],
    activity,
    errors: [
      { name: 'Hallucination', value: unverified, fill: 'var(--cyan)' },
      { name: 'Bias', value: biased, fill: 'var(--violet)' },
      { name: 'Fairness', value: unfair, fill: 'var(--amber)' },
      { name: 'Safety', value: unsafe, fill: 'var(--red)' },
    ],
    performance,
    series: models,
    sessions: sessions.map((s) => ({
      id: s.id, model: s.model, category: s.module,
      result: `${s.passed}/${s.tests.length} passed`, status: s.status,
    })),
    vulnerabilities: sessions.flatMap((s) => s.tests
      .filter((t) => t.result !== 'Passed')
      .map((t) => ({
        text: `${s.module}: ${t.input.slice(0, 60)}`,
        tag: t.result,
        tone: t.result === 'Failed' ? 'high' : 'medium',
      }))).slice(0, 5),
    status: `${sessions.filter((s) => s.status === 'Needs review').length} session(s) need review.`,
  }
}