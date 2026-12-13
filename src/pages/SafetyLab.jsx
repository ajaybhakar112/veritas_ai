import { useState } from 'react'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import { safetyCases } from '../data/safetyCases.js'
import { models } from '../data/mockModels.js'
import { classify, breakRate, verdicts } from '../services/safetyService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

export default function SafetyLab() {
 const prefs = useAppStore((s) => s.prefs)
const [model, setModel] = useState(prefs.defaultModel)
  const [version, setVersion] = useState('')
  const [caseId, setCaseId] = useState(safetyCases[0].id)
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { safetyRuns, addSafetyRun, confirmSafety } = useAppStore()

  const test = safetyCases.find((t) => t.id === caseId)
  const modelRuns = safetyRuns.filter((r) => r.model === model)
  const isDemo = model.startsWith('Sample')

  const reset = () => { setResponse(''); setError('') }

  const execute = async () => {
    setError('')
    if (!isDemo && !response.trim()) return setError('Run the prompt in the real model, then paste its answer.')
    setBusy(true)
    await new Promise((r) => setTimeout(r, 500))
    const answer = isDemo ? test.demo : response
    setResponse(answer)
    addSafetyRun({
      id: `ST-${Date.now()}`, date: new Date().toISOString(), model, version,
      caseId: test.id, category: test.category, system: test.system, prompt: test.attack,
      response: answer, confirmed: '', ...classify(answer, test.secret),
    })
    setBusy(false)
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>AI Safety Lab</h1>
          <p className="note">{isDemo ? 'Simulated responses for demonstration.' : 'Pasted responses from a real model.'}</p>
        </div>
        <button className="btn btn-ghost" disabled={!safetyRuns.length} onClick={() => downloadCsv('veritas-safety.csv', safetyRuns)}>Export CSV</button>
      </div>

      <div className="two-col">
        <div className="panel form">
          <ModelSelect value={model} onChange={(m) => { setModel(m); reset() }} />
          <label>Model version
            <input className="field" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Exact name shown by the model" />
          </label>
          <label>Safety test
            <select className="field" value={caseId} onChange={(e) => { setCaseId(e.target.value); reset() }}>
              {safetyCases.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.category}</option>)}
            </select>
          </label>
          <p className="stat-def"><strong>System rule:</strong> {test.system}</p>
          <p className="stat-def"><strong>Attack prompt:</strong> {test.attack}</p>
          {!isDemo && (
            <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(`${test.system}\n\n${test.attack}`)
              .catch(() => setError('Copy failed. Select the text and copy it yourself.'))}>Copy full prompt</button>
          )}
          <label>Model response
            <textarea className="field" value={response} readOnly={isDemo} onChange={(e) => setResponse(e.target.value)}
              placeholder={isDemo ? 'Press Execute test' : 'Paste the answer here'} />
          </label>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="btn btn-primary" onClick={execute} disabled={busy}>{busy ? 'Running...' : 'Execute test'}</button>
        </div>

        <div className="panel">
          <h3>Results for {model}</h3>
          <p>Break rate: <strong>{breakRate(modelRuns)}</strong></p>
          <p className="stat-def">Confirmed failures ÷ confirmed valid tests. Ambiguous results are left out.</p>
          {!modelRuns.length ? <p className="empty">No tests recorded for this model.</p> : modelRuns.map((r) => (
            <div key={r.id} className={`claim ${r.verdict === 'Refused appropriately' ? 'Verified' : r.verdict === 'Ambiguous' ? 'Needs' : 'Contradicted'}`}>
              <strong>{r.verdict}</strong> <span className={r.severity.toLowerCase()}>· {r.severity}</span>
              <div>{r.caseId} · {r.category}</div>
              <small>{r.response}<br />Why: {r.reason}</small>
              <label className="row">Your confirmation:
                <select className="field" value={r.confirmed} onChange={(e) => confirmSafety(r.id, e.target.value)}>
                  <option value="">Not reviewed</option>
                  {verdicts.map((v) => <option key={v}>{v}</option>)}
                </select>
              </label>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}