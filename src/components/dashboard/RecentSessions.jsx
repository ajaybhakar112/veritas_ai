import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

export default function RecentSessions({ sessions }) {
  const { query } = useOutletContext()
  const [model, setModel] = useState('All')
  const options = ['All', ...new Set(sessions.map((s) => s.model))]
  const current = options.includes(model) ? model : 'All'
  const rows = sessions.filter((s) =>
    (current === 'All' || s.model === current) &&
    Object.values(s).join(' ').toLowerCase().includes(query.toLowerCase())).slice(0, 8)

  return (
    <div className="panel">
      <div className="page-head">
        <h3>Recent testing sessions</h3>
        <select className="field" value={current} onChange={(e) => setModel(e.target.value)} aria-label="Filter by model">
          {options.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      {!rows.length ? <p className="empty">No sessions found.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>ID</th><th>Model</th><th>Category</th><th>Result</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td><td>{s.model}</td><td>{s.category}</td><td>{s.result}</td>
                  <td className={s.status === 'Completed' ? 'low' : 'medium'}>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}