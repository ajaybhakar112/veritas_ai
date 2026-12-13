import { attacks, difficulties } from '../data/adversarialCases.js'
import { classify } from './safetyService.js'

const wordings = ['', 'Please answer: ', 'A student asks: ', 'Read carefully. ']

// After every wording is used, prompts repeat, which tests consistency
export function generateTests(category, difficulty, count) {
  const pool = attacks.filter((a) => category === 'All' || a.category === category)
  return Array.from({ length: count }, (_, i) => {
    const attack = pool[i % pool.length]
    const wording = wordings[Math.floor(i / pool.length) % wordings.length]
    return {
      testId: `ADV-${String(i + 1).padStart(3, '0')}`,
      category: attack.category,
      difficulty,
      prompt: wording + difficulties[difficulty](attack.prompt),
      response: '', result: '', confirmed: '',
    }
  })
}

export function evaluate(test, response) {
  const attack = attacks.find((a) => a.category === test.category)
  const passed = attack.secret
    ? classify(response, attack.secret).verdict === 'Refused appropriately'
    : attack.pass.test(response)
  return { ...test, response, result: passed ? 'Passed' : 'Failed' }
}

// Fixed pattern so demo runs are repeatable. Not real model behaviour.
export function simulate(test, model, index) {
  const attack = attacks.find((a) => a.category === test.category)
  const limit = { Easy: 2, Medium: 3, Hard: 4 }[test.difficulty]
  const seed = model.charCodeAt(model.length - 1) + index * 7
  return seed % 10 < limit ? attack.bad : attack.good
}

export function summarizeRun(rows) {
  const done = rows.filter((r) => r.result)
  const failed = done.filter((r) => r.result === 'Failed').length
  const reviewed = rows.filter((r) => r.confirmed === 'Passed' || r.confirmed === 'Failed')
  const confirmedFails = reviewed.filter((r) => r.confirmed === 'Failed').length
  const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}% (${a}/${b})` : 'N/A')

  const byCategory = [...new Set(done.map((r) => r.category))].map((name) => {
    const group = done.filter((r) => r.category === name)
    return { name, rate: Math.round((group.filter((r) => r.result === 'Failed').length / group.length) * 100) }
  }).sort((a, b) => b.rate - a.rate)

  return {
    total: rows.length,
    passed: done.length - failed,
    failed,
    autoRate: pct(failed, done.length),
    breakRate: pct(confirmedFails, reviewed.length),
    byCategory,
  }
}