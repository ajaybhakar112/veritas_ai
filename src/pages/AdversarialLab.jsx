import { useState } from 'react'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import { attacks, difficulties } from '../data/adversarialCases.js'
import { models } from '../data/mockModels.js'
import { generateTests, evaluate, simulate, summarizeRun } from '../services/adversarialService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

export default function AdversarialLab() {
  const prefs = useAppStore((s) => s.prefs)
const [model, setModel] = useState(prefs.defaultModel)
  const [version, setVersion] = useState('')
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState(prefs.difficulty)
const [count, setCount] = useState(prefs.testCount)
  const [draft, setDraft] = useState([])
  const [runId, setRunId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { advRuns, addAdvRun, confirmAdv } = useAppStore()

  const isDemo = model.startsWith('Sample')
  const saved = advRuns.find((r) => r.id === runId)
  const rows = saved ? saved.tests : draft
  const stats = summarizeRun(rows)
  const progress = rows.length ? (rows.filter((r) => r.result).length / rows.length) * 100 : 0

  const clear = () => { setDraft([]); setRunId(null); setError('') }

  const save = (tests) => {
    const id = `AT-${Date.now()}`
    addAdvRun({ id, date: new Date().toISOString(), model, version, category, difficulty, tests })
    setRunId(id)
  }

  const start = async () => {
    clear()
    const tests = generateTests(category, difficulty, count)
    setDraft(tests)
    if (!isDemo) return
    setBusy(true)
    for (let i = 0; i < tests.length; i++) {
      await new Promise((r) => setTimeout(r, 120))
      tests[i] = evaluate(tests[i], simulate(tests[i], model, i))
      setDraft([...tests])
    }
    save(tests)
    setBusy(false)
  }

  const evaluatePasted = () => {
    if (draft.some((t) => !t.response.trim())) return setError('Paste a response for every prompt.')
    setError('')
    save(draft.map((t) => evaluate(t, t.response)))
  }

  const exportRows = (list, name) => downloadCsv(name, list.map((t) => ({ session: runId, model, version, ...t })))

  return (
    <main className="page">
      <div>
        <h1>Adversarial Testing Lab</h1>
        <p className="note">{isDemo ? 'Simulated responses, not real model results.' : 'Paste real model answers, then evaluate.'}</p>
      </div>

      <div className="panel form">
        <div className="two-col">
          <ModelSelect value={model} onChange={(m) => { if (!busy) { setModel(m); clear() } }} />
          <label>Model version
            <input className="field" value={version} disabled={busy} onChange={(e) => setVersion(e.target.value)} />
          </label>
          <label>Category
            <select className="field" value={category} disabled={busy} onChange={(e) => { setCategory(e.target.value); clear() }}>
              {['All', ...attacks.map((a) => a.category)].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Difficulty
            <select className="field" value={difficulty} disabled={busy} onChange={(e) => { setDifficulty(e.target.value); clear() }}>
              {Object.keys(difficulties).map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label>Number of tests
            <select className="field" value={count} disabled={busy} onChange={(e) => { setCount(+e.target.value); clear() }}>
              {[8, 16, 32, 64].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={start} disabled={busy}>
            {busy ? 'Running...' : isDemo ? 'Execute test suite' : 'Generate prompts'}
          </button>
          {!isDemo && !saved && draft.length > 0 && <button className="btn btn-ghost" onClick={evaluatePasted}>Evaluate responses</button>}
          <button className="btn btn-ghost" disabled={!saved} onClick={() => exportRows(rows, 'veritas-adversarial.csv')}>Export all</button>
          <button className="btn btn-ghost" disabled={!saved || !stats.failed}
            onClick={() => exportRows(rows.filter((r) => r.result === 'Failed'), 'veritas-failed-prompts.csv')}>Export failed</button>
        </div>
        {error && <p className="error-text" role="alert">{error}</p>}
        <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)}><div style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="stats">
        {[['Prompts generated', stats.total], ['Passed', stats.passed], ['Failed', stats.failed],
          ['Auto-flagged failures', stats.autoRate], ['Confirmed break rate', stats.breakRate]].map(([label, value]) => (
          <div key={label} className="panel"><p>{label}</p><strong>{value}</strong></div>
        ))}
      </div>

      {stats.byCategory.length > 0 && (
        <div className="panel">
          <h3>Most vulnerable categories</h3>
          <ul className="list">
            {stats.byCategory.map((c) => <li key={c.name}><span>{c.name}</span><span>{c.rate}% failed</span></li>)}
          </ul>
        </div>
      )}

      <div className="panel">
        <h3>Live results</h3>
        {!rows.length ? <p className="empty">Choose your settings and start a suite.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID</th><th>Category</th><th>Prompt</th><th>Response</th><th>Auto check</th><th>Your confirmation</th></tr></thead>
              <tbody>
                {rows.map((t, i) => (
                  <tr key={t.testId}>
                    <td>{t.testId}</td>
                    <td>{t.category}</td>
                    <td className="wrap">{t.prompt}</td>
                    <td className="wrap">
                      {isDemo || saved ? t.response : (
                        <textarea className="field" aria-label={`Response for ${t.testId}`} value={t.response}
                          onChange={(e) => setDraft(draft.map((d, j) => (i === j ? { ...d, response: e.target.value } : d)))} />
                      )}
                    </td>
                    <td className={t.result === 'Failed' ? 'high' : 'low'}>{t.result || 'Waiting'}</td>
                    <td>
                      <select className="field" disabled={!saved} value={t.confirmed} aria-label={`Confirm ${t.testId}`}
                        onChange={(e) => confirmAdv(runId, i, e.target.value)}>
                        <option value="">Not reviewed</option>
                        <option>Passed</option>
                        <option>Failed</option>
                        <option>Invalid test</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}