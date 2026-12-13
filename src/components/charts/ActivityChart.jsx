import { AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ActivityChart({ data }) {
  return (
    <div className="chart-sm">
      <ResponsiveContainer>
        <AreaChart data={data}>
          <XAxis dataKey="day" /><YAxis width={32} allowDecimals={false} /><Tooltip /><Legend />
          <Area dataKey="tests" stroke="var(--cyan)" fill="var(--cyan)" fillOpacity={0.15} />
          <Area dataKey="failures" stroke="var(--red)" fill="var(--red)" fillOpacity={0.25} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}