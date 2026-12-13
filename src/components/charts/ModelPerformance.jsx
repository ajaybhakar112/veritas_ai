import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const colors = ['var(--cyan)', 'var(--violet)', 'var(--amber)', 'var(--green)', 'var(--red)', 'var(--muted)']

export default function ModelPerformance({ data, series }) {
  if (!series.length) return <p className="empty">No models tested yet.</p>

  return (
    <div className="chart-sm">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="dimension" />
          <YAxis domain={[0, 100]} width={32} />
          <Tooltip cursor={false} />
          <Legend />
          {series.map((key, i) => (
            <Bar key={key} dataKey={key} fill={colors[i % colors.length]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}