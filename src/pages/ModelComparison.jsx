import { useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { models } from '../data/mockModels.js'
import { sampleResults } from '../data/benchmarkData.js'
import { metrics, fromSavedRuns, rank } from '../services/comparisonService.js'
import { downloadCsv } from '../utils/exportUtils.js'
import { useAppStore } from '../store/useAppStore.js'

const colors = ['var(--cyan)', 'var(--violet)', 'var(--amber)', 'var(--green)', 'var(--red)', 'var(--muted)']

export default function ModelComparison() {
  const store = useAppStore()
  const [source, setSource] = useState('sample')
  const [selected, setSelected] = useState(['Sample Model A', 'Sample Model B', 'Sample Model C'])
  const available = source === 'sample' ? Object.keys(sampleResults) : models
  const chosen = available.filter((m) => selected.includes(m))

  const rows = chosen.map((model) => ({
    model,
    ...(source === 'sample' ? sampleResults[model] : fromSavedRuns(model, store)),
  }))
  const { shared, ranking } = rank(rows)

  const chartData = metrics.map((m) => ({
    name: m.label, ...Object.fromEntries(rows.map((r) => [r.model, r.scores[m.key]])),
  }))
  const radarData = chartData.filter((d) => shared.some((m) => m.label === d.name))
  const categories = [...new Set(rows.flatMap((r) => Object.keys(r.categories)))]
  const categoryData = categories.map((name) => ({
    name, ...Object.fromEntries(rows.map((r) => [r.model, r.categories[name]])),
  }))

  const show = (value, count) => (value === null ? 'Not tested' : `${value}%${count ? ` (n=${count})` : ''}`)

  const toggle = (m) => setSelected((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]))

  const exportCsv = () => downloadCsv('veritas-comparison.csv', rows.map((r) => ({
    source, model: r.model, ...r.scores, hallucinationRate: r.hallucination,
  })))

  const bars = (data) => (
    <div className="chart-sm">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="name" /><YAxis domain={[0, 100]} width={32} /><Tooltip cursor={false} /><Legend />
          {rows.map((r, i) => <Bar key={r.model} dataKey={r.model} fill={colors[i]} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Model Comparison</h1>
          <p className="note">
            {source === 'sample'
              ? 'Illustrative sample data, not real benchmark results.'
              : 'From your saved tests. Sample Model results are simulated.'}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={exportCsv} disabled={!rows.length}>Export CSV</button>
      </div>

      <div className="panel form">
        <label>Data source
          <select className="field" value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="sample">Sample data</option>
            <option value="saved">My saved tests</option>
          </select>
        </label>
        <div className="row">
          {available.map((m) => (
            <label key={m} className="chip">
              <input type="checkbox" checked={selected.includes(m)} onChange={() => toggle(m)} />{m}
            </label>
          ))}
        </div>
      </div>

      {rows.length < 2 ? <div className="panel empty">Select at least two models.</div> : (
        <>
          <div className="panel table-wrap">
            <h3>Comparison table</h3>
            <table className="table">
              <thead><tr><th>Metric</th>{rows.map((r) => <th key={r.model}>{r.model}</th>)}</tr></thead>
              <tbody>
                {metrics.map((m) => (
                  <tr key={m.key}>
                    <td title={m.def}>{m.label}</td>
                    {rows.map((r) => <td key={r.model}>{show(r.scores[m.key], r.counts[m.key])}</td>)}
                  </tr>
                ))}
                <tr>
                  <td title="Claims not verified, out of all checked claims">Hallucination rate (lower is better)</td>
                  {rows.map((r) => <td key={r.model}>{show(r.hallucination)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="two-col">
            <div className="panel">
              <h3>Radar</h3>
              {radarData.length < 3 ? <p className="empty">Needs 3 dimensions tested on every selected model.</p> : (
                <div className="chart-sm">
                  <ResponsiveContainer>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="var(--line)" /><PolarAngleAxis dataKey="name" />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      {rows.map((r, i) => (
                        <Radar key={r.model} name={r.model} dataKey={r.model} stroke={colors[i]} fill={colors[i]} fillOpacity={0.12} />
                      ))}
                      <Tooltip /><Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
            <div className="panel">
              <h3>Ranking</h3>
              {!ranking.length ? <p className="empty">No dimension has been tested on all selected models.</p> : (
                <>
                  <ul className="list">
                    {ranking.map((r, i) => <li key={r.model}><span>{i + 1}. {r.model}</span><span>{r.average}%</span></li>)}
                  </ul>
                  <p className="stat-def">Average of: {shared.map((m) => m.label).join(', ')}. Compare only models given the same tests.</p>
                </>
              )}
            </div>
            <div className="panel"><h3>Scores by dimension</h3>{bars(chartData)}</div>
            <div className="panel">
              <h3>Adversarial pass rate by category</h3>
              {categoryData.length ? bars(categoryData) : <p className="empty">Run adversarial tests to see this.</p>}
            </div>
          </div>
        </>
      )}
    </main>
  )
}