import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ReliabilityLab from './pages/ReliabilityLab.jsx'
import BiasLab from './pages/BiasLab.jsx'
import FairnessLab from './pages/FairnessLab.jsx'
import SafetyLab from './pages/SafetyLab.jsx'
import AdversarialLab from './pages/AdversarialLab.jsx'
import ModelComparison from './pages/ModelComparison.jsx'
import BenchmarkCenter from './pages/BenchmarkCenter.jsx'
import Reports from './pages/Reports.jsx'
import History from './pages/History.jsx'
import Settings from './pages/Settings.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import { useAppStore } from './store/useAppStore.js'

const pages = {
  '/dashboard': <Dashboard />,
  '/reliability': <ReliabilityLab />,
  '/bias': <BiasLab />,
  '/fairness': <FairnessLab />,
  '/safety': <SafetyLab />,
  '/adversarial': <AdversarialLab />,
  '/compare': <ModelComparison />,
  '/benchmarks': <BenchmarkCenter />,
  '/reports': <Reports />,
  '/history': <History />,
  '/settings': <Settings />,
}

export default function App() {
  const theme = useAppStore((s) => s.prefs.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AppLayout />}>
        {Object.entries(pages).map(([path, element]) => (
          <Route key={path} path={path} element={element} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}