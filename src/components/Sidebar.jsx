import React from 'react'
import { useAuth } from '../hooks/useAuth.jsx'

const userNav = [
  { id: 'overview', icon: 'fa-gauge-high', label: 'Overview' },
  { id: 'predict', icon: 'fa-brain', label: 'AI Predict' },
  { id: 'route', icon: 'fa-route', label: 'Route Planner' },
  { id: 'map', icon: 'fa-map', label: 'Live Map' },
  { id: 'data', icon: 'fa-database', label: 'Traffic Data' },
]

const adminNav = [
  { id: 'overview', icon: 'fa-gauge-high', label: 'Overview' },
  { id: 'predict', icon: 'fa-brain', label: 'AI Predict' },
  { id: 'route', icon: 'fa-route', label: 'Route Planner' },
  { id: 'map', icon: 'fa-map', label: 'Live Map' },
  { id: 'data', icon: 'fa-database', label: 'Traffic Data' },
  { id: 'add', icon: 'fa-circle-plus', label: 'Add Data', adminOnly: true },
]

export default function Sidebar({ activeTab, setActiveTab, open, onClose }) {
  const { user, logout } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const nav = isAdmin ? adminNav : userNav

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-mark">
            <i className="fa fa-traffic-light" />
          </div>
          <div className="logo-text">
            <span className="logo-title">TrafficAI</span>
            <span className="logo-sub">Intelligence System</span>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">
            {(user?.username || 'U')[0].toUpperCase()}
          </div>
          <div className="user-info">
            <span className="user-name">{user?.username || 'User'}</span>
            <span className={`user-role ${isAdmin ? 'role-admin' : 'role-user'}`}>
              {isAdmin ? '⚡ ADMIN' : '👤 USER'}
            </span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {nav.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'nav-item-active' : ''} ${item.adminOnly ? 'nav-item-admin' : ''}`}
              onClick={() => { setActiveTab(item.id); onClose() }}
            >
              <i className={`fa ${item.icon}`} />
              <span>{item.label}</span>
              {item.adminOnly && <span className="nav-admin-badge">ADMIN</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item nav-logout" onClick={logout}>
            <i className="fa fa-right-from-bracket" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
