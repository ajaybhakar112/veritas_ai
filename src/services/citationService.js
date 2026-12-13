const DOI = /10\.\d{4,9}\/[^\s"”<>]+/

const words = (s) => s.toLowerCase().replace(/<[^>]+>/g, ' ').match(/[a-z0-9]+/g) || []

export const findDoi = (text) => text.match(DOI)?.[0].replace(/[.,;)\]]+$/, '')

export async function checkCitation(text) {
  const doi = findDoi(text)
  const cited = text.match(/["“]([^"”]+)["”]/)?.[1]
  const result = (status, evidence, type = 'None', severity = 'Low') =>
    ({ text, kind: 'citation', status, evidence, type, severity })

  try {
    const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`)
    if (res.status === 404) {
      return result('Needs Review', 'DOI not found in Crossref. It may be fabricated or registered elsewhere.', 'Possible fake reference', 'High')
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { message } = await res.json()
    const real = [...(message.title || []), ...(message.subtitle || [])].join(' ')
    if (!cited) return result('Needs Review', `DOI exists: "${real}". No quoted title to compare.`, 'Title not checked', 'Medium')

    const realWords = new Set(words(real))
    const citedWords = words(cited)
    const match = citedWords.filter((w) => realWords.has(w)).length / (citedWords.length || 1)
    return match >= 0.7
      ? result('Verified', `Crossref title: "${real}"`)
      : result('Contradicted', `This DOI belongs to "${real}"`, 'Wrong citation', 'High')
  } catch (e) {
    return result('Needs Review', `Crossref could not be reached (${e.message}).`, 'Check failed', 'Medium')
  }
}