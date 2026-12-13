import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const colors = ['var(--cyan)', 'var(--violet)', 'var(--amber)', 'var(--green)', 'var(--red)', 'var(--muted)']

export default function ModelRadar({ data, series }) {
  // Only draw dimensions that every model has been tested on
  const complete = data.filter((d) => series.every((key) => d[key] != null))

  if (!series.length || complete.length < 3) {
    return <p className="empty">Test each model in at least 3 dimensions.</p>
  }

  return (
    <div className="chart-sm">
      <ResponsiveContainer>
        <RadarChart data={complete}>
          <PolarGrid stroke="var(--line)" />
          <PolarAngleAxis dataKey="dimension" />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          {series.map((key, i) => (
            <Radar key={key} name={key} dataKey={key} stroke={colors[i % colors.length]}
              fill={colors[i % colors.length]} fillOpacity={0.12} />
          ))}
          <Tooltip />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}