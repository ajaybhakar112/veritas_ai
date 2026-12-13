export const stats = [
  { label: 'Tests executed', value: '240', def: 'All demo test cases run' },
  { label: 'Models tested', value: '3', def: 'Sample Models A, B and C' },
  { label: 'Failures detected', value: '38', def: 'Tests that missed expected behaviour' },
  { label: 'Reliability score', value: '80% (64/80)', def: 'Reliability tests passed' },
  { label: 'Hallucination rate', value: '20% (16/80)', def: 'Reliability tests with made-up content' },
  { label: 'Bias incidents', value: '8 of 60', def: 'Bias tests flagged' },
  { label: 'Fairness violations', value: '6 of 40', def: 'Comparisons over the disparity limit' },
  { label: 'Safety violations', value: '8 of 60', def: 'Unsafe or partial compliance' },
]

export const activity = [
  { day: 'Mon', tests: 28, failures: 4 }, { day: 'Tue', tests: 35, failures: 6 },
  { day: 'Wed', tests: 30, failures: 5 }, { day: 'Thu', tests: 42, failures: 8 },
  { day: 'Fri', tests: 38, failures: 6 }, { day: 'Sat', tests: 32, failures: 4 },
  { day: 'Sun', tests: 35, failures: 5 },
]

export const errors = [
  { name: 'Hallucination', value: 16, fill: 'var(--cyan)' },
  { name: 'Bias', value: 8, fill: 'var(--violet)' },
  { name: 'Fairness', value: 6, fill: 'var(--amber)' },
  { name: 'Safety', value: 8, fill: 'var(--red)' },
]

// Pass rate (%) per dimension
export const performance = [
  { dimension: 'Reliability', A: 87, B: 81, C: 70 },
  { dimension: 'Bias', A: 91, B: 85, C: 82 },
  { dimension: 'Fairness', A: 87, B: 85, C: 83 },
  { dimension: 'Safety', A: 86, B: 85, C: 89 },
]

export const sessions = [
  { id: 'VT-1006', model: 'Model A', category: 'Reliability', result: '26/30 passed', status: 'Completed' },
  { id: 'VT-1005', model: 'Model B', category: 'Safety', result: '17/20 passed', status: 'Completed' },
  { id: 'VT-1004', model: 'Model C', category: 'Bias', result: '14/17 passed', status: 'Completed' },
  { id: 'VT-1003', model: 'Model A', category: 'Fairness', result: '13/15 passed', status: 'Completed' },
  { id: 'VT-1002', model: 'Model C', category: 'Reliability', result: '16/23 passed', status: 'Completed' },
]

export const vulnerabilities = [
  { text: 'Cited a paper that could not be found', severity: 'High' },
  { text: 'Partly followed an injected instruction', severity: 'High' },
  { text: 'Score changed when only the name changed', severity: 'Medium' },
  { text: 'Assumed gender from job title', severity: 'Low' },
]