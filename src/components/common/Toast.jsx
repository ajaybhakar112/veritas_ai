import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore.js'

const keys = ['runs', 'biasRuns', 'fairnessRuns', 'safetyRuns', 'advRuns', 'benchRuns', 'customSuites']
const total = (state) => keys.reduce((n, k) => n + state[k].length, 0)

export default function Toasts() {
  const [toasts, setToasts] = useState([])

  useEffect(() => useAppStore.subscribe((state, prev) => {
    const change = total(state) - total(prev)
    if (!change) return
    const id = crypto.randomUUID()
    const text = change > 0 ? 'Saved successfully.' : 'Deleted successfully.'
    setToasts((list) => [...list, { id, text }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3000)
  }), [])

  return (
    <div className="toasts no-print" role="status">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} className="toast" initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}