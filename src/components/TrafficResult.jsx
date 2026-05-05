import React from 'react'

const levelConfig = {
  HIGH:   { icon: 'fa-circle-exclamation', color: '#ff4757', bg: 'rgba(255,71,87,0.08)',   border: 'rgba(255,71,87,0.25)',   label: 'HIGH TRAFFIC' },
  MEDIUM: { icon: 'fa-chart-bar',          color: '#ffb700', bg: 'rgba(255,183,0,0.08)',   border: 'rgba(255,183,0,0.25)',   label: 'MEDIUM TRAFFIC' },
  LOW:    { icon: 'fa-circle-check',       color: '#00ff9d', bg: 'rgba(0,255,157,0.08)',   border: 'rgba(0,255,157,0.25)',   label: 'LOW TRAFFIC' },
}

export function TrafficResult({ data, location }) {
  if (!data) return null
  const level = (data.trafficLevel || data.level || 'UNKNOWN').toUpperCase()
  const cfg = levelConfig[level] || { icon: 'fa-circle-question', color: '#888', bg: 'rgba(136,136,136,0.08)', border: 'rgba(136,136,136,0.2)', label: 'UNKNOWN' }

  const details = [
    data.congestionScore !== undefined && { label: 'Congestion Score', value: `${data.congestionScore}%`, color: cfg.color },
    data.avgSpeed !== undefined         && { label: 'Avg Speed',        value: `${data.avgSpeed} km/h` },
    data.vehicleCount !== undefined     && { label: 'Vehicle Count',    value: data.vehicleCount.toLocaleString() },
    data.duration                       && { label: 'Est. Duration',    value: data.duration },
    data.predictedTime                  && { label: 'Peak Time',        value: data.predictedTime },
  ].filter(Boolean)

  return (
    <div className="result-panel" style={{ borderColor: cfg.border, background: cfg.bg }}>
      <div className="result-header">
        <div className="result-badge" style={{ background: cfg.color }}>
          <i className={`fa ${cfg.icon}`} />
          <span>{cfg.label}</span>
        </div>
        <div className="result-location">
          <i className="fa fa-location-dot" />
          <span>{location || data.location || 'Unknown location'}</span>
        </div>
      </div>

      {details.length > 0 && (
        <div className="result-details">
          {details.map(d => (
            <div key={d.label} className="result-detail">
              <span className="detail-label">{d.label}</span>
              <span className="detail-value" style={d.color ? { color: d.color } : {}}>{d.value}</span>
            </div>
          ))}
        </div>
      )}

      {data.alert && (
        <div className="result-alert" style={{ borderColor: cfg.color, color: cfg.color }}>
          <i className="fa fa-bell" /> {data.alert}
        </div>
      )}
      {data.recommendation && (
        <div className="result-recommendation">
          <i className="fa fa-lightbulb" style={{ color: '#ffb700' }} />
          <span>{data.recommendation}</span>
        </div>
      )}
    </div>
  )
}

export function RouteResult({ data }) {
  if (!data) return null

  const levelCfg = levelConfig[(data.trafficLevel || '').toUpperCase()]

  const details = [
    data.distance      && { label: 'Distance',   value: data.distance },
    data.estimatedTime && { label: 'Est. Time',   value: data.estimatedTime },
    data.trafficLevel  && { label: 'Traffic',     value: data.trafficLevel, color: levelCfg?.color },
  ].filter(Boolean)

  return (
    <div className="result-panel" style={{ borderColor: 'rgba(0,229,255,0.25)', background: 'rgba(0,229,255,0.05)' }}>
      <div className="result-header">
        <div className="result-badge" style={{ background: '#00e5ff' }}>
          <i className="fa fa-route" />
          <span>ROUTE ANALYSIS</span>
        </div>
        <div className="result-location">
          <i className="fa fa-arrow-right" />
          <span>{data.start || data.from} → {data.end || data.to}</span>
        </div>
      </div>

      {details.length > 0 && (
        <div className="result-details">
          {details.map(d => (
            <div key={d.label} className="result-detail">
              <span className="detail-label">{d.label}</span>
              <span className="detail-value" style={d.color ? { color: d.color } : {}}>{d.value}</span>
            </div>
          ))}
        </div>
      )}

      {data.alternativeRoute && (
        <div className="result-recommendation">
          <i className="fa fa-code-branch" style={{ color: '#00e5ff' }} />
          <span><strong>Alternative:</strong> {data.alternativeRoute}</span>
        </div>
      )}
      {data.recommendation && (
        <div className="result-recommendation">
          <i className="fa fa-lightbulb" style={{ color: '#ffb700' }} />
          <span>{data.recommendation}</span>
        </div>
      )}
    </div>
  )
}
