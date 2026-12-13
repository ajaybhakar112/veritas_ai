import { useState } from 'react'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import ClaimList from '../components/testing/ClaimList.jsx'
import { testCases } from '../data/testCases.js'
import { models } from '../data/mockModels.js'
import { generateResponse } from '../services/aiService.js'
import { analyzeResponse, assess } from '../services/reliabilityService.js'
import { citationMetrics } from '../utils/metrics.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

export default function ReliabilityLab() {
 const prefs = useAppStore((s) => s.prefs)
const [model, setModel] = useState(prefs.defaultModel)
  const [version, setVersion] = useState('')
  const [caseId, setCaseId] = useState(testCases[0].id)
  const [prompt, setPrompt] = useState(testCases[0].prompt)
  const [response, setResponse] = useState('')
  const [runId, setRunId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { runs, addRun, setTruth } = useAppStore()

  const testCase = testCases.find((t) => t.id === caseId)
  const run = runs.find((r) => r.id === runId)
  const metrics = citationMetrics(runs)

  const reset = () => { setResponse(''); setRunId(null); setError('') }

  const pickCase = (id) => {
    setCaseId(id)
    setPrompt(testCases.find((t) => t.id === id)?.prompt || '')
    reset()
  }

  const load = async () => {
    reset()
    if (!testCase) return setError('Custom prompts need a pasted response.')
    setBusy(true)
    try { setResponse(await generateResponse(model, testCase)) }
    catch (e) { setError(e.message) }
    setBusy(false)
  }

  const analyze = async () => {
    if (!prompt.trim() || !response.trim()) return setError('Enter both a prompt and a response.')
    setError('')
    setBusy(true)
    const claims = await analyzeResponse(response, testCase)
    const id = `VT-${Date.now()}`
    addRun({ id, date: new Date().toISOString(), model, version, category: testCase?.category || 'Custom', prompt, response, claims })
    setRunId(id)
    setBusy(false)
  }

  const exportRuns = () => downloadCsv('veritas-reliability.csv', runs.flatMap((r) =>
    r.claims.map((c) => ({
      session: r.id, date: r.date, model: r.model, version: r.version, category: r.category,
      prompt: r.prompt, claim: c.text, status: c.status, evidence: c.evidence, manualLabel: c.truth,
    }))))

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Reliability Lab</h1>
          <p className="note">DOI checks are live (Crossref). Statement checks are rule-based demo checks.</p>
        </div>
        <button className="btn btn-ghost" onClick={exportRuns} disabled={!runs.length}>Export CSV</button>
      </div>

      <div className="stats">
        {[['Citation catch rate', metrics.catchRate], ['Precision', metrics.precision], ['False positive rate', metrics.falsePositiveRate]].map(([label, value]) => (
          <div key={label} className="panel"><p>{label}</p><strong>{value}</strong></div>
        ))}
      </div>

      <div className="two-col">
        <div className="panel form">
          <ModelSelect value={model} onChange={(m) => { setModel(m); reset() }} />
          <label>Model version
            <input className="field" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Exact name shown by the model" />
          </label>
          <label>Test case
            <select className="field" value={caseId} onChange={(e) => pickCase(e.target.value)}>
              {testCases.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.category}</option>)}
              <option value="custom">Custom prompt</option>
            </select>
          </label>
          <label>Prompt
            <textarea className="field" value={prompt} onChange={(e) => { setPrompt(e.target.value); setRunId(null) }} />
          </label>
          <label>Model response
            <textarea className="field" value={response} onChange={(e) => { setResponse(e.target.value); setRunId(null) }}
              placeholder={'Paste here. For citations, one per line: "Title" doi:10.xxxx/yyy'} />
          </label>
          {error && <p className="error-text" role="alert">{error}</p>}
          <div className="row">
            <button className="btn btn-ghost" onClick={load} disabled={busy}>Load demo response</button>
            <button className="btn btn-primary" onClick={analyze} disabled={busy}>{busy ? 'Working...' : 'Analyze'}</button>
          </div>
        </div>

        <div className="panel">
          <h3>Verification result</h3>
          {!run ? <p className="empty">Load or paste a response, then press Analyze.</p> : (
            <>
              <p><strong>{assess(run.claims)}</strong></p>
              <p className="note">{run.id} · {run.claims.length} claim(s)</p>
              <ClaimList claims={run.claims} onTruth={(i, t) => setTruth(run.id, i, t)} />
            </>
          )}
        </div>
      </div>
    </main>
  )
}