import { motion } from 'framer-motion'

export default function StatCard({ label, value, def, index }) {
  return (
    <motion.div className="panel card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}>
      <p>{label}</p>
      <div className="stat-value">{value}</div>
      <p className="stat-def">{def}</p>
    </motion.div>
  )
}