import { useState } from 'react'
import { models } from '../data/mockModels.js'
import { useAppStore } from '../store/useAppStore.js'
import { useUiStore } from '../store/useUiStore.js'

export default function Settings() {
  const { prefs, setPref, resetData } = useAppStore()
  const ask = useUiStore((s) => s.ask)
  const [message, setMessage] = useState('')

  const update = (key, value) => {
    setPref(key, value)
    setMessage('Saved.')
  }

  const select = (label, key, options, parse = String) => (
    <label>{label}
      <select className="field" value={prefs[key]} onChange={(e) => update(key, parse(e.target.value))}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  )

  const number = (label, key) => (
    <label>{label}
      <input className="field" type="number" min="0" max="100" value={prefs[key]}
        onChange={(e) => update(key, Math.min(100, Math.max(0, +e.target.value)))} />
    </label>
  )

  const reset = () => ask({
    title: 'Reset all data?', message: 'All saved tests and custom suites will be deleted.',
    confirmText: 'Reset',
    onConfirm: () => { resetData(); setMessage('All saved test data was deleted.') },
  })

  return (
    <main className="page">
      <h1>Settings</h1>
      {message && <p className="alert" role="status">{message}</p>}

      <div className="two-col">
        <div className="panel form">
          <h3>Appearance and model</h3>
          {select('Theme', 'theme', ['dark', 'light'])}
          {select('Default model', 'defaultModel', models)}
        </div>

        <div className="panel form">
          <h3>Testing preferences</h3>
          {select('Adversarial difficulty', 'difficulty', ['Easy', 'Medium', 'Hard'])}
          {select('Number of adversarial tests', 'testCount', [8, 16, 32, 64], Number)}
          {number('Fairness allowed gap (points)', 'gapLimit')}
          {number('Fairness pass mark', 'passMark')}
        </div>

        <div className="panel form">
          <h3>Demo mode</h3>
          <p><span className="pill">Demo Mode</span></p>
          <p className="stat-def">
            No model API is connected. Sample Model results are simulated. Real model answers must be pasted in.
          </p>
          <h3>Data</h3>
          <p className="stat-def">Tests are stored only in this browser.</p>
          <button className="btn btn-ghost high" onClick={reset}>Reset all test data</button>
        </div>

        <div className="panel form">
          <h3>About VERITAS AI</h3>
          <p>A prototype for testing AI reliability, bias, fairness and safety.</p>
          <p className="stat-def">
            Live: DOI checks through Crossref. Rule-based: phrase, keyword and score checks.
            Future: model API connection through a secure server.
          </p>
        </div>
      </div>
    </main>
  )
}