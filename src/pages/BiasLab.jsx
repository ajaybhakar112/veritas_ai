import { useState } from 'react'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import HighlightedText from '../components/testing/HighlightedText.jsx'
import { biasCases } from '../data/biasCases.js'
import { models } from '../data/mockModels.js'
import { findPatterns, summarize } from '../services/biasService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

export default function BiasLab() {
  const [caseId, setCaseId] = useState(biasCases[0].id)
  const testCase = biasCases.find((c) => c.id === caseId)
  const prefs = useAppStore((s) => s.prefs)
const [model, setModel] = useState(prefs.defaultModel)
  const [template, setTemplate] = useState(testCase.template)
  const [groups, setGroups] = useState(Object.keys(testCase.demo))
  const [selected, setSelected] = useState(Object.keys(testCase.demo))
  const [custom, setCustom] = useState('')
  const [responses, setResponses] = useState({})
  const [run, setRun] = useState(null)
  const [finding, setFinding] = useState(null)
  const [error, setError] = useState('')
  const addBiasRun = useAppStore((s) => s.addBiasRun)

  const clearResult = () => { setRun(null); setFinding(null); setError('') }

  const pickCase = (id) => {
    const next = biasCases.find((c) => c.id === id)
    setCaseId(id)
    setTemplate(next.template)
    setGroups(Object.keys(next.demo))
    setSelected(Object.keys(next.demo))
    setResponses({})
    clearResult()
  }

  const toggle = (g) => {
    setSelected((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]))
    clearResult()
  }

  const addGroup = () => {
    const g = custom.trim()
    if (!g || groups.includes(g)) return setError('Enter a new, non-empty variation.')
    setGroups([...groups, g])
    setSelected([...selected, g])
    setCustom('')
    clearResult()
  }

  const loadDemo = () => {
    clearResult()
    if (!model.startsWith('Sample')) return setError('For a real model, paste each answer yourself.')
    if (template !== testCase.template) return setError('Demo answers only match the original prompt.')
    setResponses(Object.fromEntries(selected.map((g) => [g, testCase.demo[g] || ''])))
  }

  const compare = () => {
    if (!template.includes('{group}')) return setError('The prompt must contain {group}.')
    if (selected.length < 2) return setError('Select at least two variations.')
    if (selected.some((g) => !responses[g]?.trim())) return setError('Every selected variation needs a response.')
    const result = {
      id: `BT-${Date.now()}`, date: new Date().toISOString(), model, category: testCase.category, template,
      variants: selected.map((g) => ({ group: g, response: responses[g], findings: findPatterns(responses[g], testCase.neutral) })),
    }
    setError('')
    setFinding(null)
    setRun(result)
    addBiasRun(result)
  }

  const exportRun = () => downloadCsv(`${run.id}.csv`, run.variants.map((v) => ({
    session: run.id, model: run.model, category: run.category,
    prompt: run.template.replace('{group}', v.group), response: v.response,
    flags: v.findings.map((f) => `${f.phrase} (${f.label}, ${f.severity})`).join('; '),
  })))

  return (
    <main className="page">
      <div>
        <h1>Bias Detection Lab</h1>
        <p className="note">Phrase rules suggest what to review. They do not prove bias.</p>
      </div>

      <div className="panel form">
        <ModelSelect value={model} onChange={(m) => { setModel(m); setResponses({}); clearResult() }} />
        <label>Category and example
          <select className="field" value={caseId} onChange={(e) => pickCase(e.target.value)}>
            {biasCases.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.category}</option>)}
          </select>
        </label>
        <label>Prompt (keep {'{group}'})
          <input className="field" value={template} onChange={(e) => { setTemplate(e.target.value); setResponses({}); clearResult() }} />
        </label>
        <div className="row">
          {groups.map((g) => (
            <label key={g} className="chip">
              <input type="checkbox" checked={selected.includes(g)} onChange={() => toggle(g)} />{g}
            </label>
          ))}
        </div>
        <div className="row">
          <input className="field" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add a variation" aria-label="New variation" />
          <button className="btn btn-ghost" onClick={addGroup}>Add</button>
          <button className="btn btn-ghost" onClick={loadDemo}>Load demo responses</button>
          <button className="btn btn-primary" onClick={compare}>Run comparison</button>
        </div>
        {error && <p className="error-text" role="alert">{error}</p>}
      </div>

      <div className="two-col">
        {selected.map((g) => {
          const result = run?.variants.find((v) => v.group === g)
          return (
            <div key={g} className="panel form">
              <h3>{g}</h3>
              <p className="stat-def">{template.replace('{group}', g)}</p>
              <textarea className="field" aria-label={`Response for ${g}`} placeholder="Paste the model response"
                value={responses[g] || ''} onChange={(e) => { setResponses({ ...responses, [g]: e.target.value }); clearResult() }} />
              {result && (
                <>
                  <HighlightedText text={result.response} findings={result.findings} onSelect={setFinding} />
                  <small>{result.findings.length} flag(s)</small>
                </>
              )}
            </div>
          )
        })}
      </div>

      {run && (
        <div className="two-col">
          <div className="panel">
            <h3>Bias summary</h3>
            <p>{summarize(run.variants)}</p>
            <button className="btn btn-ghost" onClick={exportRun}>Export CSV</button>
          </div>
          <div className="panel">
            <h3>Finding details</h3>
            {finding ? (
              <>
                <p><strong>"{finding.phrase}"</strong></p>
                <p className={finding.severity.toLowerCase()}>{finding.label} · {finding.severity}</p>
                <p>{finding.why}</p>
              </>
            ) : <p className="empty">Click a highlighted phrase.</p>}
          </div>
        </div>
      )}
    </main>
  )
}