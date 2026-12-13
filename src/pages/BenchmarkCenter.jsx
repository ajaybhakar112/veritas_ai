import { useState } from 'react'
import ModelSelect from '../components/testing/ModelSelect.jsx'
import SuiteBuilder from '../components/testing/SuiteBuilder.jsx'
import TestDetails from '../components/testing/TestDetails.jsx'
import { suites } from '../data/benchmarkSuites.js'
import { scoreTest, simulateOutput, finalResult, countChanges } from '../services/benchmarkService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'
import { useUiStore } from '../store/useUiStore.js'

export default function BenchmarkCenter() {
  const { customSuites, benchRuns, addBenchRun, confirmBench, deleteSuite, prefs } = useAppStore()
  const ask = useUiStore((s) => s.ask)
  const allSuites = [...suites, ...customSuites]
  const [suiteId, setSuiteId] = useState(suites[0].id)
  const [model, setModel] = useState(prefs.defaultModel)
  const [version, setVersion] = useState('')
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState('All')
  const [outputs, setOutputs] = useState({})
  const [runId, setRunId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')

  const suite = allSuites.find((s) => s.id === suiteId) || suites[0]
  const saved = benchRuns.find((r) => r.id === runId)
  const tests = saved ? saved.tests : suite.tests.filter((t) =>
    (category === 'All' || t.category === category) && (difficulty === 'All' || t.difficulty === difficulty))
  const paste = !model.startsWith('Sample') || tests.some((t) => !t.good)

  const clear = () => { setRunId(null); setOutputs({}); setError('') }
  const pickSuite = (id) => { setSuiteId(id); setCategory('All'); setDifficulty('All'); clear() }

  const execute = () => {
    if (!tests.length) return setError('No tests match these filters.')
    if (paste && tests.some((t) => !outputs[t.id]?.trim())) return setError('Paste an output for every test.')
    const run = {
      id: `BM-${Date.now()}`, date: new Date().toISOString(), suiteId: suite.id, suiteName: suite.name,
      suiteVersion: suite.version, model, version, category, difficulty, simulated: !paste,
      tests: tests.map((t, i) => scoreTest(t, paste ? outputs[t.id] : simulateOutput(t, model, i))),
    }
    setError('')
    addBenchRun(run)
    setRunId(run.id)
  }

  const openRun = (r) => {
    setSuiteId(r.suiteId); setModel(r.model); setVersion(r.version)
    setCategory(r.category); setDifficulty(r.difficulty); setRunId(r.id); setError('')
  }

  const removeSuite = () => ask({
    title: 'Delete suite?', message: `"${suite.name}" will be removed permanently.`,
    confirmText: 'Delete',
    onConfirm: () => { deleteSuite(suite.id); pickSuite(suites[0].id) },
  })

  const exportRun = () => downloadCsv(`${saved.id}.csv`, saved.tests.map((t) => ({
    run: saved.id, suite: saved.suiteName, suiteVersion: saved.suiteVersion, model: saved.model,
    version: saved.version, simulated: saved.simulated, testId: t.id, prompt: t.prompt,
    expected: t.expected, rule: t.mode, keywords: t.terms.join('; '), output: t.output,
    result: finalResult(t), timestamp: t.timestamp,
  })))

  const previous = saved && benchRuns.slice(benchRuns.indexOf(saved) + 1).find((r) =>
    r.suiteId === saved.suiteId && r.model === saved.model && r.version === saved.version)
  const changes = saved ? countChanges(saved, previous) : null
  const passed = saved?.tests.filter((t) => finalResult(t) === 'Passed').length

  return (
    <main className="page">
      <div>
        <h1>Benchmarking Center</h1>
        <p className="note">{paste ? 'Paste real outputs, then evaluate.' : 'Simulated outputs, not real model results.'}</p>
      </div>

      <div className="two-col">
        <div className="panel form">
          <label>Test suite
            <select className="field" value={suite.id} onChange={(e) => pickSuite(e.target.value)}>
              {allSuites.map((s) => <option key={s.id} value={s.id}>{s.name} (v{s.version})</option>)}
            </select>
          </label>
          <ModelSelect value={model} onChange={(m) => { setModel(m); clear() }} />
          <label>Model version
            <input className="field" value={version} onChange={(e) => { setVersion(e.target.value); setRunId(null) }} />
          </label>
          <label>Category
            <select className="field" value={category} onChange={(e) => { setCategory(e.target.value); clear() }}>
              {['All', ...new Set(suite.tests.map((t) => t.category))].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Difficulty
            <select className="field" value={difficulty} onChange={(e) => { setDifficulty(e.target.value); clear() }}>
              {['All', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          {error && <p className="error-text" role="alert">{error}</p>}
          <div className="row">
            {saved
              ? <button className="btn btn-primary" onClick={clear}>Run again</button>
              : <button className="btn btn-primary" onClick={execute}>{paste ? 'Evaluate outputs' : 'Run benchmark'}</button>}
            <button className="btn btn-ghost" disabled={!saved} onClick={exportRun}>Export CSV</button>
            {suite.id.startsWith('custom') && (
              <button className="btn btn-ghost" onClick={removeSuite}>Delete suite</button>
            )}
          </div>
        </div>
        <SuiteBuilder onSaved={pickSuite} />
      </div>

      <div className="panel">
        <h3>Tests</h3>
        {saved && (
          <p>{passed}/{saved.tests.length} passed
            {changes !== null && ` · ${changes} result(s) changed since the previous run`}</p>
        )}
        {!tests.length ? <p className="empty">No tests match these filters.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID</th><th>Prompt</th><th>Output</th><th>Result</th><th>Details</th></tr></thead>
              <tbody>
                {tests.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td className="wrap">{t.prompt}</td>
                    <td className="wrap">
                      {saved ? t.output : paste ? (
                        <textarea className="field" aria-label={`Output for ${t.id}`} value={outputs[t.id] || ''}
                          onChange={(e) => setOutputs({ ...outputs, [t.id]: e.target.value })} />
                      ) : 'Waiting'}
                    </td>
                    <td>
                      {saved ? (
                        <select className="field" value={finalResult(t)} aria-label={`Result for ${t.id}`}
                          onChange={(e) => confirmBench(saved.id, t.id, e.target.value)}>
                          <option>Passed</option><option>Failed</option>
                        </select>
                      ) : 'Not run'}
                    </td>
                    <td><button className="btn btn-ghost" onClick={() => setDetail(t)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h3>Benchmark history</h3>
        {!benchRuns.length ? <p className="empty">No benchmark runs yet.</p> : (
          <ul className="list">
            {benchRuns.map((r) => (
              <li key={r.id}>
                <span>{r.suiteName} · {r.model} · {new Date(r.date).toLocaleString()}</span>
                <button className="btn btn-ghost" onClick={() => openRun(r)}>Open</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {detail && <TestDetails test={detail} onClose={() => setDetail(null)} />}
    </main>
  )
}