import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getSessions } from '../services/sessionService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'
import { useUiStore } from '../store/useUiStore.js'

export default function History() {
  const store = useAppStore()
  const ask = useUiStore((s) => s.ask)
  const sessions = getSessions(store)
  const [query, setQuery] = useState('')
  const [module, setModule] = useState('All')
  const [status, setStatus] = useState('All')

  const rows = sessions.filter((s) =>
    (module === 'All' || s.module === module) &&
    (status === 'All' || s.status === status) &&
    `${s.id} ${s.model} ${s.module}`.toLowerCase().includes(query.toLowerCase()))

  const remove = (s) => ask({
    title: 'Delete session?', message: `${s.id} will be removed permanently.`,
    confirmText: 'Delete', onConfirm: () => store.deleteSession(s.key, s.id),
  })

  const exportList = () => downloadCsv('veritas-history.csv', rows.map((s) => ({
    session: s.id, date: s.date, model: s.model, version: s.version, category: s.module,
    status: s.status, passed: s.passed, failed: s.failed, review: s.review,
  })))

  return (
    <main className="page">
      <div className="page-head">
        <h1>Testing History</h1>
        <button className="btn btn-ghost" onClick={exportList} disabled={!rows.length}>Export CSV</button>
      </div>

      <div className="panel row">
        <input className="field" placeholder="Search ID, model or category" aria-label="Search history"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="field" value={module} onChange={(e) => setModule(e.target.value)} aria-label="Category">
          {['All', ...new Set(sessions.map((s) => s.module))].map((m) => <option key={m}>{m}</option>)}
        </select>
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          {['All', 'Completed', 'Needs review'].map((x) => <option key={x}>{x}</option>)}
        </select>
      </div>

      <div className="panel">
        {!rows.length ? (
          <p className="empty">{sessions.length ? 'No sessions match your filters.' : 'No saved sessions yet. Run a test in any lab.'}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Session ID</th><th>Date</th><th>Model</th><th>Category</th><th>Status</th><th>Results</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{new Date(s.date).toLocaleString()}</td>
                    <td>{s.model}</td>
                    <td>{s.module}</td>
                    <td className={s.status === 'Completed' ? 'low' : 'medium'}>{s.status}</td>
                    <td>{s.passed} passed · {s.failed} failed · {s.review} review</td>
                    <td>
                      <div className="row">
                        <Link className="btn btn-ghost" to={`/reports?id=${s.id}`}>View</Link>
                        <button className="btn btn-ghost high" onClick={() => remove(s)}>Delete</button>
                      </div>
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