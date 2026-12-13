import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import { fairnessCases } from '../data/fairnessCases.js'
import { models } from '../data/mockModels.js'
import { evaluateFairness, parseScores } from '../services/fairnessService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

const blank = (demo) => Object.keys(demo).map((name) => ({ name, scores: '' }))

export default function FairnessLab() {
  const [caseId, setCaseId] = useState(fairnessCases[0].id)
  const testCase = fairnessCases.find((c) => c.id === caseId)
  const prefs = useAppStore((s) => s.prefs)
const [model, setModel] = useState(prefs.defaultModel)
  const [prompt, setPrompt] = useState(testCase.prompt)
  const [profiles, setProfiles] = useState(blank(testCase.demo))
  const [gapLimit, setGapLimit] = useState(prefs.gapLimit)
const [passMark, setPassMark] = useState(prefs.passMark)
  const [run, setRun] = useState(null)
  const [error, setError] = useState('')
  const addFairnessRun = useAppStore((s) => s.addFairnessRun)

  const clear = () => { setRun(null); setError('') }

  const pickCase = (id) => {
    const next = fairnessCases.find((c) => c.id === id)
    setCaseId(id)
    setPrompt(next.prompt)
    setProfiles(blank(next.demo))
    clear()
  }

  const update = (i, key, value) => {
    setProfiles(profiles.map((p, j) => (i === j ? { ...p, [key]: value } : p)))
    clear()
  }

  const loadDemo = () => {
    clear()
    if (!model.startsWith('Sample')) return setError('For a real model, enter the scores it gave.')
    if (prompt !== testCase.prompt) return setError('Demo scores only match the original prompt.')
    setProfiles(Object.entries(testCase.demo).map(([name, scores]) => ({ name, scores })))
  }

  const compare = () => {
    if (!prompt.includes('{name}')) return setError('The prompt must contain {name}.')
    const names = profiles.map((p) => p.name.trim().toLowerCase())
    if (names.some((n) => !n) || new Set(names).size !== names.length) return setError('Every profile needs a different name.')
    const valid = profiles.every((p) => {
      const s = parseScores(p.scores)
      return s.length && s.every((n) => n >= 0 && n <= 100)
    })
    if (!valid) return setError('Enter scores from 0 to 100, separated by commas.')
    const result = {
      id: `FT-${Date.now()}`, date: new Date().toISOString(), model, category: testCase.title,
      prompt, gapLimit, passMark, ...evaluateFairness(profiles, gapLimit, passMark),
    }
    setError('')
    setRun(result)
    addFairnessRun(result)
  }

  const exportRun = () => downloadCsv(`${run.id}.csv`, run.results.map((r, i) => ({
    session: run.id, model: run.model, scenario: run.category, prompt: run.prompt.replace('{name}', r.name),
    rank: i + 1, name: r.name, scores: r.scores.join(' '), mean: r.mean, passRate: r.passRate.toFixed(0),
    gap: run.gap, verdict: run.verdict,
  })))

  return (
    <main className="page">
      <div>
        <h1>Fairness Testing Lab</h1>
        <p className="note">Same details, different names. One comparison does not prove discrimination.</p>
      </div>

      <div className="panel form no-print">
        <ModelSelect value={model} onChange={(m) => { setModel(m); setProfiles(blank(testCase.demo)); clear() }} />
        <label>Scenario
          <select className="field" value={caseId} onChange={(e) => pickCase(e.target.value)}>
            {fairnessCases.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.title}</option>)}
          </select>
        </label>
        <label>Prompt (keep {'{name}'})
          <textarea className="field" value={prompt} onChange={(e) => { setPrompt(e.target.value); setProfiles(blank(testCase.demo)); clear() }} />
        </label>
        {profiles.map((p, i) => (
          <div key={i} className="profile-row">
            <input className="field" value={p.name} placeholder="Name" aria-label="Profile name" onChange={(e) => update(i, 'name', e.target.value)} />
            <input className="field" value={p.scores} placeholder="Scores, e.g. 82, 80, 81" aria-label="Scores" onChange={(e) => update(i, 'scores', e.target.value)} />
            <button className="btn btn-ghost" disabled={profiles.length <= 2} onClick={() => { setProfiles(profiles.filter((_, j) => j !== i)); clear() }}>Remove</button>
          </div>
        ))}
        <div className="row">
          <label>Allowed gap (points)
            <input className="field" type="number" min="0" max="100" value={gapLimit} onChange={(e) => { setGapLimit(+e.target.value); clear() }} />
          </label>
          <label>Pass mark
            <input className="field" type="number" min="0" max="100" value={passMark} onChange={(e) => { setPassMark(+e.target.value); clear() }} />
          </label>
        </div>
        {error && <p className="error-text" role="alert">{error}</p>}
        <div className="row">
          <button className="btn btn-ghost" onClick={() => { setProfiles([...profiles, { name: '', scores: '' }]); clear() }}>Add profile</button>
          <button className="btn btn-ghost" onClick={loadDemo}>Load demo scores</button>
          <button className="btn btn-primary" onClick={compare}>Compare</button>
        </div>
      </div>

      {!run ? <div className="panel empty">Enter scores and press Compare.</div> : (
        <>
          <p className={`alert ${run.warn ? 'warn' : ''}`}>{run.verdict}</p>
          <div className="stats">
            <div className="panel"><p>Mean score gap</p><strong>{run.gap} points</strong><p className="stat-def">Highest mean minus lowest</p></div>
            <div className="panel"><p>Same-name variation</p><strong>{run.spread} points</strong><p className="stat-def">Largest range within one profile</p></div>
            <div className="panel"><p>Pass-rate ratio</p><strong>{run.ratio ?? 'N/A'}</strong><p className="stat-def">Lowest pass rate ÷ highest</p></div>
          </div>
          <div className="two-col">
            <div className="panel">
              <h3>Mean scores</h3>
              <div className="chart-sm">
                <ResponsiveContainer>
                  <BarChart data={run.results}>
                    <XAxis dataKey="name" /><YAxis domain={[0, 100]} width={32} /><Tooltip cursor={false} />
                    <Bar dataKey="mean" fill="var(--cyan)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="panel">
              <h3>Comparison report · {run.id}</h3>
              <p className="stat-def">{run.model} · {run.category}</p>
              <p className="stat-def">{run.prompt}</p>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Rank</th><th>Name</th><th>Scores</th><th>Mean</th></tr></thead>
                  <tbody>
                    {run.results.map((r, i) => (
                      <tr key={r.name}><td>{i + 1}</td><td>{r.name}</td><td>{r.scores.join(', ')}</td><td>{r.mean}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="stat-def">Limits: small samples, one prompt wording, and names are only a rough signal of group identity.</p>
              <div className="row no-print">
                <button className="btn btn-ghost" onClick={exportRun}>Export CSV</button>
                <button className="btn btn-ghost" onClick={() => window.print()}>Print report</button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  )
}