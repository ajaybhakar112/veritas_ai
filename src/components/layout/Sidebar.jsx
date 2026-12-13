import { NavLink } from 'react-router-dom'
import { LayoutDashboard, SearchCheck, Users, Scale, ShieldCheck, Swords, GitCompare, Gauge, FileText, History, Settings, PanelLeft } from 'lucide-react'

export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reliability', label: 'Reliability Lab', icon: SearchCheck },
  { to: '/bias', label: 'Bias Lab', icon: Users },
  { to: '/fairness', label: 'Fairness Lab', icon: Scale },
  { to: '/safety', label: 'Safety Lab', icon: ShieldCheck },
  { to: '/adversarial', label: 'Adversarial Lab', icon: Swords },
  { to: '/compare', label: 'Model Comparison', icon: GitCompare },
  { to: '/benchmarks', label: 'Benchmarks', icon: Gauge },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button className="side-link collapse-btn" onClick={onToggle} aria-label="Toggle sidebar">
        <PanelLeft size={18} /> <span className="label">VERITAS AI</span>
      </button>
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className="side-link" title={label}>
          <Icon size={18} /> <span className="label">{label}</span>
        </NavLink>
      ))}
    </aside>
  )
}