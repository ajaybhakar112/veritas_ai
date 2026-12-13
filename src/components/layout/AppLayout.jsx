import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import Toasts from '../common/Toast.jsx'
import ConfirmModal from '../common/Modal.jsx'

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [query, setQuery] = useState('')
  const { pathname } = useLocation()

  return (
    <div className="app">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className="main">
        <Topbar query={query} setQuery={setQuery} showSearch={pathname === '/dashboard'} />
        <Outlet context={{ query }} />
      </div>
      <Toasts />
      <ConfirmModal />
    </div>
  )
}