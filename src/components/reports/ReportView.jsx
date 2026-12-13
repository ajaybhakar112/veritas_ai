import { downloadCsv } from '../../utils/exportUtils.js'

export default function ReportView({ report }) {
  const facts = [
    ['Model', report.model], ['Version', report.version], ['Category', report.module],
    ['Test cases', report.tests.length], ['Passed', report.passed], ['Failed', report.failed],
    ['Needs review', report.review], ['Failure rate', report.failureRate], ['Catch rate', report.catchRate],
  ]

  const exportCsv = () => downloadCsv(`report-${report.id}.csv`, report.tests.map((t) => ({
    session: report.id, date: report.date, model: report.model, version: report.version,
    category: report.module, ...t,
  })))

  return (
    <section className="panel form">
      <div className="page-head">
        <div>
          <h3>Report {report.id}</h3>
          <p className="stat-def">{new Date(report.date).toLocaleString()} · {report.status}</p>
        </div>
        <div className="row no-print">
          <button className="btn btn-ghost" onClick={exportCsv}>Export CSV</button>
          <button className="btn btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </div>

      {report.model.startsWith('Sample') && <p className="alert warn">Simulated demo session, not real model results.</p>}

      <div className="stats">
        {facts.map(([label, value]) => (
          <div key={label}><p className="stat-def">{label}</p><strong>{value}</strong></div>
        ))}
      </div>

      <h3>Individual results and evidence</h3>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Test</th><th>Input</th><th>Output</th><th>Result</th><th>Evidence</th></tr></thead>
          <tbody>
            {report.tests.map((t, i) => (
              <tr key={i}>
                <td>{t.name}</td>
                <td className="wrap">{t.input}</td>
                <td className="wrap">{t.output}</td>
                <td className={t.result === 'Failed' ? 'high' : t.result === 'Review' ? 'medium' : 'low'}>{t.result}</td>
                <td className="wrap">{t.evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Recommendations</h3>
      <ul className="list">{report.recommendations.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  )
}