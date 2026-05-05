import React, { useState, useEffect } from 'react'
import { trafficAPI } from '../utils/api.js'

const levelColor = { HIGH: '#ff4757', MEDIUM: '#ffb700', LOW: '#00ff9d' }
const levelIcon  = { HIGH: 'fa-triangle-exclamation', MEDIUM: 'fa-chart-bar', LOW: 'fa-circle-check' }

export default function TrafficDataTable({ refresh }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    trafficAPI.all()
      .then(res => { setData(Array.isArray(res.data) ? res.data : []); setError('') })
      .catch(() => setError('Failed to load traffic data.'))
      .finally(() => setLoading(false))
  }, [refresh])

  if (loading) return (
    <div className="table-loading">
      <div className="spinner" style={{ width: 28, height: 28 }} />
      <p>Loading traffic data...</p>
    </div>
  )

  if (error) return (
    <div className="alert alert-error"><i className="fa fa-circle-exclamation" /> {error}</div>
  )

  if (!data.length) return (
    <div className="empty-state">
      <i className="fa fa-database empty-icon" />
      <p>No traffic data available yet.</p>
    </div>
  )

  return (
    <div className="table-wrapper">
      <div className="table-meta">
        <span>{data.length} records</span>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Location</th>
            <th>Vehicles</th>
            <th>Avg Speed</th>
            <th>Level</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const level = (row.trafficLevel || row.level || '').toUpperCase()
            const color = levelColor[level] || '#888'
            const icon = levelIcon[level] || 'fa-circle-question'
            return (
              <tr key={row.id || i}>
                <td className="td-num">{i + 1}</td>
                <td>
                  <span className="td-location">
                    <i className="fa fa-location-dot" style={{ color: '#00e5ff' }} />
                    {row.location}
                  </span>
                </td>
                <td>{row.vehicleCount?.toLocaleString() ?? '—'}</td>
                <td>{row.avgSpeed ? `${row.avgSpeed} km/h` : '—'}</td>
                <td>
                  <span className="level-badge" style={{ color, borderColor: color, background: `${color}15` }}>
                    <i className={`fa ${icon}`} />
                    {level || 'UNKNOWN'}
                  </span>
                </td>
                <td className="td-time">
                  {row.timestamp ? new Date(row.timestamp).toLocaleString() : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
