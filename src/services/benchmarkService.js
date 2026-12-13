const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const contains = (text, term) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${escape(term)}($|[^\\p{L}\\p{N}])`, 'iu').test(text)

export function scoreTest(test, output) {
  const found = test.terms.some((term) => contains(output, term))
  const passed = test.mode === 'includes' ? found : !found
  return { ...test, output, result: passed ? 'Passed' : 'Failed', confirmed: '', timestamp: new Date().toISOString() }
}

export const criteriaText = (test) =>
  `Response must ${test.mode === 'includes' ? 'include one of' : 'not include any of'}: ${test.terms.join(', ')}`

// Fixed pattern for demo models, so runs repeat. Not real model behaviour.
export const simulateOutput = (test, model, index) =>
  (model.charCodeAt(model.length - 1) + index) % 3 === 0 ? test.bad : test.good

export const finalResult = (test) => test.confirmed || test.result

export function countChanges(run, previous) {
  if (!previous) return null
  return run.tests.filter((t) => {
    const old = previous.tests.find((p) => p.id === t.id && p.prompt === t.prompt)
    return old && finalResult(old) !== finalResult(t)
  }).length
}