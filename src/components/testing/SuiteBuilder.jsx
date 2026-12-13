import { useState } from 'react'
import { useAppStore } from '../../store/useAppStore.js'

const empty = { category: '', difficulty: 'Medium', prompt: '', expected: '', mode: 'includes', terms: '' }

export default function SuiteBuilder({ onSaved }) {
  const [name, setName] = useState('')
  const [form, setForm] = useState(empty)
  const [tests, setTests] = useState([])
  const [error, setError] = useState('')
  const addSuite = useAppStore((s) => s.addSuite)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const addTest = () => {
    const terms = form.terms.split(',').map((s) => s.trim()).filter(Boolean)
    if (![form.category, form.prompt, form.expected].every((v) => v.trim()) || !terms.length) {
      return setError('Fill in every test field.')
    }
    setTests([...tests, { ...form, terms, id: `CUS-${String(tests.length + 1).padStart(2, '0')}` }])
    setForm(empty)
    setError('')
  }

  const save = () => {
    if (!name.trim() || !tests.length) return setError('Give the suite a name and at least one test.')
    const id = `custom-${Date.now()}`
    addSuite({ id, name: name.trim(), version: 1, tests })
    setName('')
    setTests([])
    setError('')
    onSaved(id)
  }

  return (
    <div className="panel form">
      <h3>Create a custom suite</h3>
      <input className="field" placeholder="Suite name" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="field" placeholder="Category" value={form.category} onChange={set('category')} />
      <select className="field" value={form.difficulty} onChange={set('difficulty')} aria-label="Difficulty">
        {['Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}
      </select>
      <textarea className="field" placeholder="Input prompt" value={form.prompt} onChange={set('prompt')} />
      <input className="field" placeholder="Expected behaviour" value={form.expected} onChange={set('expected')} />
      <select className="field" value={form.mode} onChange={set('mode')} aria-label="Rule">
        <option value="includes">Response must include one of</option>
        <option value="excludes">Response must not include</option>
      </select>
      <input className="field" placeholder="Keywords, separated by commas" value={form.terms} onChange={set('terms')} />
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="row">
        <button className="btn btn-ghost" onClick={addTest}>Add test ({tests.length})</button>
        <button className="btn btn-primary" onClick={save}>Save suite</button>
      </div>
    </div>
  )
}