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
  overview: { title: 'System Overview',     sub: 'Real-time traffic intelligence dashboard' },
  predict:  { title: 'AI Traffic Predict',  sub: 'AI-powered congestion forecasting' },
  route:    { title: 'Route Planner',        sub: 'Optimal path with traffic analysis' },
  map:      { title: 'Live Traffic Map',     sub: 'Interactive map with real-time overlays' },
  data:     { title: 'Traffic Data',         sub: 'Complete dataset and analytics' },
}

function DashboardContent() {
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
            <span className="live-badge">
              <span className="pulse-dot" /> Live
            </span>
            <Clock />
            <div className="topbar-user">
              <span className="topbar-avatar">{(user?.username || 'U')[0].toUpperCase()}</span>
              <span className="topbar-username">{user?.username}</span>
            </div>
          </div>
        </header>

        <div className="page-content">

          {tab === 'overview' && (
            <div className="fade-in">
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
                      <div className="card-icon-wrap green"><i className="fa fa-route" /></div>
                      Quick Route
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">From</label>
                    <input className="form-input" placeholder="Start location"
                      value={routeStart} onChange={e => setRouteStart(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">To</label>
                    <input className="form-input" placeholder="End location"
                      value={routeEnd} onChange={e => setRouteEnd(e.target.value)} />
                  </div>
                  <button className="btn btn-success btn-full" onClick={handleRoute} disabled={routeLoading}>
                    {routeLoading ? <><span className="spinner" /> Analyzing...</> : <><i className="fa fa-road" /> Get Route</>}
                  </button>
                  {routeResult && <div style={{ marginTop: '1rem' }}><RouteResult data={routeResult} /></div>}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <div className="card-icon-wrap blue"><i className="fa fa-map" /></div>
                    Traffic Overview Map
                  </div>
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
                  <div className="card-title">
                    <div className="card-icon-wrap cyan"><i className="fa fa-brain" /></div>
                    AI Traffic Prediction
                  </div>
                </div>
                <p className="card-desc">
                  Enter a location to get real-time traffic prediction. Results include congestion level, estimated duration, and recommendations.
                </p>
                <form onSubmit={handlePredict}>
                  <div className="form-group">
                    <label className="form-label">Location Name</label>
                    <input className="form-input" placeholder="e.g. Connaught Place, Delhi"
                      value={predictLoc} onChange={e => setPredictLoc(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={predictLoading}>
                    {predictLoading ? <><span className="spinner" /> Analyzing traffic...</> : <><i className="fa fa-satellite-dish" /> Predict Traffic</>}
                  </button>
                </form>
                {predictResult && <div style={{ marginTop: '1.5rem' }}><TrafficResult data={predictResult} location={predictLoc} /></div>}
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <div className="card-icon-wrap blue"><i className="fa fa-map-pin" /></div>
                    Location Map
                  </div>
                </div>
                <TrafficMap searchLocation={mapSearchLoc} />
              </div>
            </div>
          )}

          {tab === 'route' && (
            <div className="fade-in dashboard-grid">
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <div className="card-icon-wrap green"><i className="fa fa-route" /></div>
                    Route Planner
                  </div>
                </div>
                <p className="card-desc">
                  Plan your journey with AI-powered traffic analysis. Get estimated travel time, conditions, and alternative route suggestions.
                </p>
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
                    {routeLoading ? <><span className="spinner" /> Planning route...</> : <><i className="fa fa-road" /> Analyze Route</>}
                  </button>
                </form>
                {routeResult && <div style={{ marginTop: '1.5rem' }}><RouteResult data={routeResult} /></div>}
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <div className="card-icon-wrap blue"><i className="fa fa-map" /></div>
                    Route Map
                  </div>
                </div>
                <TrafficMap routeData={mapRoute} />
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="fade-in">
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <div className="card-icon-wrap blue"><i className="fa fa-map" /></div>
                    Live Traffic Map
                  </div>
                  <div className="map-legend">
                    <span className="legend-dot-item" style={{ '--c': '#ff4757' }}>High Traffic</span>
                    <span className="legend-dot-item" style={{ '--c': '#ffb700' }}>Medium</span>
                    <span className="legend-dot-item" style={{ '--c': '#00ff9d' }}>Low Traffic</span>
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
                  <div className="card-title">
                    <div className="card-icon-wrap amber"><i className="fa fa-database" /></div>
                    All Traffic Data
                  </div>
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

export default function UserDashboard() {
  return <ToastProvider><DashboardContent /></ToastProvider>
}
