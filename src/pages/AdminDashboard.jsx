import React, { useState, useEffect } from 'react'
import { ToastProvider, useToast } from '../components/Toast.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import { trafficAPI } from '../utils/api.js'
import Sidebar from '../components/Sidebar.jsx'
import TrafficMap from '../components/TrafficMap.jsx'
import TrafficDataTable from '../components/TrafficDataTable.jsx'
import { TrafficResult, RouteResult } from '../components/TrafficResult.jsx'
import OverviewStats from '../components/OverviewStats.jsx'

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t) }, [])
  return <span className="time-badge">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
}

const tabTitles = {
  overview: { title: 'Admin Overview',    sub: 'Full system control and analytics' },
  predict:  { title: 'AI Traffic Predict', sub: 'AI-powered congestion forecasting' },
  route:    { title: 'Route Planner',      sub: 'Optimal path with traffic analysis' },
  map:      { title: 'Live Traffic Map',   sub: 'Interactive map with real-time overlays' },
  data:     { title: 'Traffic Database',   sub: 'Complete dataset management' },
  add:      { title: 'Add Traffic Data',   sub: 'Submit new traffic observation' },
}

function AdminDashboardContent() {
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()
  const toast = useToast()

  const [predictLoc, setPredictLoc] = useState('')
  const [predictResult, setPredictResult] = useState(null)
  const [predictLoading, setPredictLoading] = useState(false)
  const [mapSearchLoc, setMapSearchLoc] = useState(null)

  const [routeStart, setRouteStart] = useState('')
  const [routeEnd, setRouteEnd] = useState('')
  const [routeResult, setRouteResult] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [mapRoute, setMapRoute] = useState(null)

  const [addForm, setAddForm] = useState({ location: '', vehicleCount: '', avgSpeed: '' })
  const [addLoading, setAddLoading] = useState(false)
  const [tableRefresh, setTableRefresh] = useState(0)
  const [allData, setAllData] = useState([])

  const handlePredict = async (e) => {
    e && e.preventDefault()
    if (!predictLoc.trim()) return
    setPredictLoading(true); setPredictResult(null)
    try {
      const res = await trafficAPI.predict(predictLoc)
      setPredictResult(res.data); setMapSearchLoc(predictLoc)
      toast('Prediction complete!', 'success')
    } catch (err) { toast(err.response?.data?.message || 'Prediction failed.', 'error') }
    finally { setPredictLoading(false) }
  }

  const handleRoute = async (e) => {
    e && e.preventDefault()
    if (!routeStart.trim() || !routeEnd.trim()) return
    setRouteLoading(true); setRouteResult(null)
    try {
      const res = await trafficAPI.route({ start: routeStart, end: routeEnd })
      setRouteResult(res.data); setMapRoute({ start: routeStart, end: routeEnd })
      toast('Route analyzed!', 'success')
    } catch (err) { toast(err.response?.data?.message || 'Route prediction failed.', 'error') }
    finally { setRouteLoading(false) }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!addForm.location || !addForm.vehicleCount || !addForm.avgSpeed) { toast('Fill all fields', 'error'); return }
    setAddLoading(true)
    try {
      await trafficAPI.add({ ...addForm, vehicleCount: Number(addForm.vehicleCount), avgSpeed: Number(addForm.avgSpeed) })
      toast('Traffic data added successfully!', 'success')
      setAddForm({ location: '', vehicleCount: '', avgSpeed: '' })
      setTableRefresh(p => p + 1)
    } catch (err) { toast(err.response?.data?.message || 'Failed to add data.', 'error') }
    finally { setAddLoading(false) }
  }

  const trafficPoints = allData.map(d => ({ location: d.location, level: d.trafficLevel || d.level }))

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={tab} setActiveTab={setTab} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(true)}>
              <i className="fa fa-bars" />
            </button>
            <div className="topbar-title">
              <h2>{tabTitles[tab]?.title}</h2>
              <p>{tabTitles[tab]?.sub}</p>
            </div>
          </div>
          <div className="topbar-right">
            <span className="admin-tag">⚡ ADMIN</span>
            <span className="live-badge"><span className="pulse-dot" /> Live</span>
            <Clock />
            <div className="topbar-user">
              <span className="topbar-avatar admin-avatar">{(user?.username || 'A')[0].toUpperCase()}</span>
              <span className="topbar-username">{user?.username}</span>
            </div>
          </div>
        </header>

        <div className="page-content">

          {tab === 'overview' && (
            <div className="fade-in">
              <div className="admin-notice">
                <i className="fa fa-shield-halved" />
                <span><strong>Admin Mode Active</strong> — Full access including data management and AI model updates.</span>
              </div>
              <OverviewStats onDataLoaded={setAllData} />
              <div className="dashboard-grid">
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      <div className="card-icon-wrap cyan"><i className="fa fa-brain" /></div>
                      Quick Predict
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <div className="input-row">
                      <input className="form-input" placeholder="e.g. MG Road, Bangalore"
                        value={predictLoc} onChange={e => setPredictLoc(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handlePredict()} />
                      <button className="btn btn-primary icon-btn" onClick={handlePredict} disabled={predictLoading}>
                        {predictLoading ? <span className="spinner" /> : <i className="fa fa-magnifying-glass" />}
                      </button>
                    </div>
                  </div>
                  {predictResult && <TrafficResult data={predictResult} location={predictLoc} />}
                </div>

                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      <div className="card-icon-wrap amber"><i className="fa fa-circle-plus" /></div>
                      Quick Add Data
                    </div>
                    <span className="admin-chip">ADMIN</span>
                  </div>
                  <form onSubmit={handleAdd}>
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input className="form-input" placeholder="Location name"
                        value={addForm.location} onChange={e => setAddForm(p => ({ ...p, location: e.target.value }))} />
                    </div>
                    <div className="input-row" style={{ marginBottom: '1rem' }}>
                      <div style={{ flex: 1 }}>
                        <label className="form-label">Vehicles</label>
                        <input type="number" className="form-input" placeholder="Count"
                          value={addForm.vehicleCount} onChange={e => setAddForm(p => ({ ...p, vehicleCount: e.target.value }))} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label className="form-label">Avg Speed</label>
                        <input type="number" className="form-input" placeholder="km/h"
                          value={addForm.avgSpeed} onChange={e => setAddForm(p => ({ ...p, avgSpeed: e.target.value }))} />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={addLoading}>
                      {addLoading ? <><span className="spinner" /> Submitting...</> : <><i className="fa fa-upload" /> Submit</>}
                    </button>
                  </form>
                </div>
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap blue"><i className="fa fa-map" /></div>Traffic Overview Map</div>
                  <div className="map-legend">
                    <span className="legend-dot-item" style={{ '--c': '#ff4757' }}>High</span>
                    <span className="legend-dot-item" style={{ '--c': '#ffb700' }}>Medium</span>
                    <span className="legend-dot-item" style={{ '--c': '#00ff9d' }}>Low</span>
                  </div>
                </div>
                <TrafficMap trafficPoints={trafficPoints} />
              </div>
            </div>
          )}

          {tab === 'predict' && (
            <div className="fade-in dashboard-grid">
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap cyan"><i className="fa fa-brain" /></div>AI Traffic Prediction</div>
                </div>
                <form onSubmit={handlePredict}>
                  <div className="form-group">
                    <label className="form-label">Location Name</label>
                    <input className="form-input" placeholder="e.g. Connaught Place, Delhi"
                      value={predictLoc} onChange={e => setPredictLoc(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={predictLoading}>
                    {predictLoading ? <><span className="spinner" /> Analyzing...</> : <><i className="fa fa-satellite-dish" /> Predict Traffic</>}
                  </button>
                </form>
                {predictResult && <div style={{ marginTop: '1.5rem' }}><TrafficResult data={predictResult} location={predictLoc} /></div>}
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap blue"><i className="fa fa-map-pin" /></div>Location Map</div>
                </div>
                <TrafficMap searchLocation={mapSearchLoc} />
              </div>
            </div>
          )}

          {tab === 'route' && (
            <div className="fade-in dashboard-grid">
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap green"><i className="fa fa-route" /></div>Route Planner</div>
                </div>
                <form onSubmit={handleRoute}>
                  <div className="form-group">
                    <label className="form-label">Start Location</label>
                    <input className="form-input" placeholder="e.g. Bandra, Mumbai"
                      value={routeStart} onChange={e => setRouteStart(e.target.value)} />
                  </div>
                  <div className="route-arrow"><i className="fa fa-arrow-down" /></div>
                  <div className="form-group">
                    <label className="form-label">End Location</label>
                    <input className="form-input" placeholder="e.g. Andheri, Mumbai"
                      value={routeEnd} onChange={e => setRouteEnd(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-success btn-full" disabled={routeLoading}>
                    {routeLoading ? <><span className="spinner" /> Planning...</> : <><i className="fa fa-road" /> Analyze Route</>}
                  </button>
                </form>
                {routeResult && <div style={{ marginTop: '1.5rem' }}><RouteResult data={routeResult} /></div>}
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap blue"><i className="fa fa-map" /></div>Route Map</div>
                </div>
                <TrafficMap routeData={mapRoute} />
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="fade-in">
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap blue"><i className="fa fa-map" /></div>Live Traffic Map</div>
                  <div className="map-legend">
                    <span className="legend-dot-item" style={{ '--c': '#ff4757' }}>High</span>
                    <span className="legend-dot-item" style={{ '--c': '#ffb700' }}>Medium</span>
                    <span className="legend-dot-item" style={{ '--c': '#00ff9d' }}>Low</span>
                  </div>
                </div>
                <TrafficMap trafficPoints={trafficPoints} />
              </div>
            </div>
          )}

          {tab === 'data' && (
            <div className="fade-in">
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap amber"><i className="fa fa-database" /></div>Traffic Database</div>
                  <button className="btn btn-secondary btn-sm" onClick={() => setTableRefresh(p => p + 1)}>
                    <i className="fa fa-rotate" /> Refresh
                  </button>
                </div>
                <TrafficDataTable refresh={tableRefresh} />
              </div>
            </div>
          )}

          {tab === 'add' && (
            <div className="fade-in">
              <div className="dashboard-grid">
                <div className="card">
                  <div className="card-header">
                    <div className="card-title"><div className="card-icon-wrap amber"><i className="fa fa-circle-plus" /></div>Add Traffic Data</div>
                    <span className="admin-chip">ADMIN ONLY</span>
                  </div>
                  <form onSubmit={handleAdd}>
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input className="form-input" placeholder="e.g. Sector 18, Noida"
                        value={addForm.location} onChange={e => setAddForm(p => ({ ...p, location: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Vehicle Count</label>
                      <input type="number" className="form-input" placeholder="e.g. 450" min="0"
                        value={addForm.vehicleCount} onChange={e => setAddForm(p => ({ ...p, vehicleCount: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Average Speed (km/h)</label>
                      <input type="number" className="form-input" placeholder="e.g. 35" min="0" max="200"
                        value={addForm.avgSpeed} onChange={e => setAddForm(p => ({ ...p, avgSpeed: e.target.value }))} />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={addLoading} style={{ marginTop: '0.5rem' }}>
                      {addLoading ? <><span className="spinner" /> Submitting...</> : <><i className="fa fa-upload" /> Submit Data</>}
                    </button>
                  </form>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div className="card-title"><div className="card-icon-wrap cyan"><i className="fa fa-circle-info" /></div>Guidelines</div>
                  </div>
                  {[
                    { icon: 'fa-location-dot', color: '#00e5ff', title: 'Location Format', desc: 'Use readable names like "MG Road, Bangalore".' },
                    { icon: 'fa-car',           color: '#00ff9d', title: 'Vehicle Count',   desc: 'Total observed vehicles at the location.' },
                    { icon: 'fa-gauge-high',    color: '#ffb700', title: 'Average Speed',   desc: 'Mean vehicle speed in km/h.' },
                    { icon: 'fa-robot',         color: '#ff4757', title: 'AI Processing',   desc: 'System auto-classifies level (LOW/MEDIUM/HIGH).' },
                  ].map(tip => (
                    <div key={tip.title} className="guideline-item">
                      <div className="guideline-icon" style={{ background: `${tip.color}15`, color: tip.color }}>
                        <i className={`fa ${tip.icon}`} />
                      </div>
                      <div>
                        <p className="guideline-title">{tip.title}</p>
                        <p className="guideline-desc">{tip.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title"><div className="card-icon-wrap blue"><i className="fa fa-table" /></div>Recent Entries</div>
                  <button className="btn btn-secondary btn-sm" onClick={() => setTableRefresh(p => p + 1)}>
                    <i className="fa fa-rotate" /> Refresh
                  </button>
                </div>
                <TrafficDataTable refresh={tableRefresh} />
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}

export default function AdminDashboard() {
  return <ToastProvider><AdminDashboardContent /></ToastProvider>
}
