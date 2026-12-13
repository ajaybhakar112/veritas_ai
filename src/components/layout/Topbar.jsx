import { Link } from 'react-router-dom'

export default function Topbar({ query, setQuery, showSearch }) {
  return (
    <header className="topbar">
      <Link to="/" className="brand">VERITAS AI</Link>
      {showSearch && (
        <input className="field" placeholder="Search sessions..." aria-label="Search sessions"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      <span className="pill">Demo Mode</span>
    </header>
  )
}