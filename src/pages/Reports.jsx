import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ReportView from '../components/reports/ReportView.jsx'
import { getSessions } from '../services/sessionService.js'
import { useAppStore } from '../store/useAppStore.js'

export default function Reports() {
  const sessions = getSessions(useAppStore())
  const [params, setParams] = useSearchParams()
  const [module, setModule] = useState('All')
  const filtered = sessions.filter((s) => module === 'All' || s.module === module)
  const report = filtered.find((s) => s.id === params.get('id')) || filtered[0]

  return (
    <main className="page">
      <h1>Results and Reports</h1>

      {!sessions.length ? (
        <div className="panel empty">
          <p>No saved tests yet.</p>
          <Link to="/reliability" className="btn btn-primary">Run your first test</Link>
        </div>
      ) : (
        <>
          <div className="panel row no-print">
            <label>Category{' '}
              <select className="field" value={module} onChange={(e) => { setModule(e.target.value); setParams({}) }}>
                {['All', ...new Set(sessions.map((s) => s.module))].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label>Session{' '}
              <select className="field" value={report?.id || ''} onChange={(e) => setParams({ id: e.target.value })}>
                {filtered.map((s) => <option key={s.id} value={s.id}>{s.id} · {s.module} · {s.model}</option>)}
              </select>
            </label>
          </div>
          {report && <ReportView report={report} />}
        </>
      )}
    </main>
  )
}