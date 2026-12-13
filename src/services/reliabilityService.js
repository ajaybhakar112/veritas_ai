import { checkCitation, findDoi } from './citationService.js'

const splitClaims = (response) =>
  response.split('\n').flatMap((line) =>
    findDoi(line) ? [line] : line.split(/(?<=[.!?])\s+/)).map((s) => s.trim()).filter(Boolean)

export async function analyzeResponse(response, testCase) {
  const claims = []
  for (const text of splitClaims(response)) {
    if (findDoi(text)) {
      claims.push(await checkCitation(text))
      continue
    }
    const hit = testCase?.rules.find((r) => text.toLowerCase().includes(r.includes))
    claims.push({
      text, kind: 'statement',
      status: hit?.status || 'Unverified',
      evidence: hit?.evidence || 'No reference evidence available.',
      type: hit?.type || 'Unsupported claim',
      severity: hit?.severity || 'Medium',
    })
  }
  return claims
}

export function assess(claims) {
  const has = (s) => claims.some((c) => c.status === s)
  if (has('Contradicted')) return 'Failed: contains contradicted claims'
  if (has('Needs Review')) return 'Needs human review'
  if (has('Unverified')) return 'Inconclusive: some claims are unverified'
  return 'Passed: all claims matched the evidence'
}