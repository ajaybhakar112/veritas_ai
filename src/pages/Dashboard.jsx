import { useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/dashboard/StatCard.jsx'
import RecentSessions from '../components/dashboard/RecentSessions.jsx'
import ActivityChart from '../components/charts/ActivityChart.jsx'
import ErrorPie from '../components/charts/ErrorPie.jsx'
import ModelPerformance from '../components/charts/ModelPerformance.jsx'
import { demoDashboard, savedDashboard } from '../services/dashboardService.js'
import { getSessions } from '../services/sessionService.js'
import { useAppStore } from '../store/useAppStore.js'

export default function Dashboard() {
  const store = useAppStore()
  const hasData = getSessions(store).length > 0
  const [choice, setChoice] = useState('')
  const source = choice || (hasData ? 'saved' : 'demo')
  const data = source === 'demo' ? demoDashboard : savedDashboard(store)

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="note">
            {source === 'demo' ? 'Demonstration data, not real model results.' : 'Your saved tests. Sample Model results are simulated.'}
          </p>
        </div>
        <div className="row">
          <select className="field" value={source} onChange={(e) => setChoice(e.target.value)} aria-label="Data source">
            <option value="demo">Demo data</option>
            <option value="saved">My saved tests</option>
          </select>
          <Link to="/reliability" className="btn btn-primary">New reliability test</Link>
          <Link to="/adversarial" className="btn btn-ghost">Run adversarial suite</Link>
        </div>
      </div>

      <div className="stats">
        {data.stats.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
      </div>

      <div className="two-col">
        <div className="panel"><h3>Testing activity</h3><ActivityChart data={data.activity} /></div>
        <div className="panel"><h3>Error distribution</h3><ErrorPie data={data.errors} /></div>
        <div className="panel"><h3>Model pass rate (%)</h3><ModelPerformance data={data.performance} series={data.series} /></div>
        <div className="panel">
          <h3>Recent vulnerabilities</h3>
          {!data.vulnerabilities.length ? <p className="empty">None recorded.</p> : (
            <ul className="list">
              {data.vulnerabilities.map((v, i) => (
                <li key={i}><span>{v.text}</span><span className={v.tone}>{v.tag}</span></li>
              ))}
            </ul>
          )}
          <p className="note">{data.status}</p>
        </div>
      </div>

      <RecentSessions sessions={data.sessions} />
    </main>
  )
}