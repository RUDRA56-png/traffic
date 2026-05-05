import React, { useState, useEffect } from 'react'
import { trafficAPI } from '../utils/api.js'

export default function OverviewStats({ onDataLoaded }) {
  const [stats, setStats] = useState({ total: 0, high: 0, medium: 0, low: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    trafficAPI.all().then(res => {
      const data = Array.isArray(res.data) ? res.data : []
      const s = { total: data.length, high: 0, medium: 0, low: 0 }
      data.forEach(d => {
        const l = (d.trafficLevel || d.level || '').toUpperCase()
        if (l === 'HIGH') s.high++
        else if (l === 'MEDIUM') s.medium++
        else if (l === 'LOW') s.low++
      })
      setStats(s)
      onDataLoaded?.(data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Total Records', value: stats.total, icon: 'fa-database', color: '#00e5ff', bg: 'rgba(0,229,255,0.08)', sub: 'All time entries' },
    { label: 'High Traffic', value: stats.high, icon: 'fa-triangle-exclamation', color: '#ff4757', bg: 'rgba(255,71,87,0.08)', sub: 'Congested zones' },
    { label: 'Medium Traffic', value: stats.medium, icon: 'fa-chart-line', color: '#ffb700', bg: 'rgba(255,183,0,0.08)', sub: 'Moderate zones' },
    { label: 'Low Traffic', value: stats.low, icon: 'fa-circle-check', color: '#00ff9d', bg: 'rgba(0,255,157,0.08)', sub: 'Clear zones' },
  ]

  return (
    <div className="stats-grid">
      {cards.map((c, i) => (
        <div key={c.label} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
          <div className="stat-card-top">
            <div className="stat-icon" style={{ background: c.bg, color: c.color }}>
              <i className={`fa ${c.icon}`} />
            </div>
            <span className="stat-pulse" style={{ background: c.color }} />
          </div>
          <div className="stat-value" style={{ color: c.color }}>
            {loading ? <span className="stat-loading" /> : c.value}
          </div>
          <div className="stat-label">{c.label}</div>
          <div className="stat-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  )
}
