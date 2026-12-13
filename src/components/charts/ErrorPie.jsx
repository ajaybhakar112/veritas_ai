import { PieChart, Pie, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ErrorPie({ data }) {
  if (!data.some((d) => d.value)) return <p className="empty">No issues recorded yet.</p>

  return (
    <div className="chart-sm">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} stroke="none" />
          <Tooltip /><Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}