import React, { useEffect, useRef, useState } from 'react'

const GEOAPIFY_KEY = 'YOUR_GEOAPIFY_KEY'

async function geocode(address) {
  const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${GEOAPIFY_KEY}&limit=1`
  const res = await fetch(url)
  const data = await res.json()
  const f = data.features?.[0]
  if (!f) return null
  return { lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }
}

async function getRoute(fromCoord, toCoord) {
  const url = `https://api.geoapify.com/v1/routing?waypoints=${fromCoord.lat},${fromCoord.lon}|${toCoord.lat},${toCoord.lon}&mode=drive&details=instruction_details&apiKey=${GEOAPIFY_KEY}`
  const res = await fetch(url)
  return res.json()
}

const levelColor = { HIGH: '#ff4757', MEDIUM: '#ffb700', LOW: '#00ff9d' }

export default function TrafficMap({ searchLocation, routeData, trafficPoints = [] }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const [mapReady, setMapReady] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (mapInstanceRef.current) return
    if (typeof window === 'undefined') return

    const initMap = () => {
      if (!window.L) return
      const map = window.L.map(mapRef.current, { zoomControl: true }).setView([20.5937, 78.9629], 5)
      window.L.tileLayer(
        `https://maps.geoapify.com/v1/tile/dark-matter/{z}/{x}/{y}.png?apiKey=${GEOAPIFY_KEY}`,
        { attribution: '© Geoapify © OpenStreetMap', maxZoom: 20 }
      ).addTo(map)
      mapInstanceRef.current = map
      setMapReady(true)
    }

    if (window.L) { initMap(); return }
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = initMap
    document.head.appendChild(script)
  }, [])

  // Search location pin
  useEffect(() => {
    if (!mapReady || !searchLocation) return
    const map = mapInstanceRef.current
    map.eachLayer(l => { if (l._isMarker) map.removeLayer(l) })
    setStatus('Locating...')
    geocode(searchLocation).then(coord => {
      if (!coord) { setStatus('Location not found'); return }
      const icon = window.L.divIcon({
        html: `<div style="width:16px;height:16px;background:#00e5ff;border-radius:50%;border:3px solid #fff;box-shadow:0 0 12px #00e5ff"></div>`,
        iconSize: [16, 16], iconAnchor: [8, 8], className: ''
      })
      const marker = window.L.marker([coord.lat, coord.lon], { icon })
      marker._isMarker = true
      marker.addTo(map).bindPopup(`<b style="color:#00e5ff">${searchLocation}</b>`).openPopup()
      map.setView([coord.lat, coord.lon], 14)
      setStatus('')
    })
  }, [mapReady, searchLocation])

  // Route
  useEffect(() => {
    if (!mapReady || !routeData) return
    const map = mapInstanceRef.current
    map.eachLayer(l => { if (l._isRoute || l._isMarker) map.removeLayer(l) })
    setStatus('Calculating route...')
    Promise.all([geocode(routeData.start), geocode(routeData.end)]).then(([from, to]) => {
      if (!from || !to) { setStatus('Could not geocode locations'); return }
      getRoute(from, to).then(data => {
        const coords = data.features?.[0]?.geometry?.coordinates
        if (!coords) return
        const latLngs = coords.map(c => [c[1], c[0]])
        const poly = window.L.polyline(latLngs, { color: '#00e5ff', weight: 4, opacity: 0.9 })
        poly._isRoute = true
        poly.addTo(map)
        const startIcon = window.L.divIcon({ html: `<div style="background:#00ff9d;width:14px;height:14px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 10px #00ff9d"></div>`, iconSize:[14,14], iconAnchor:[7,7], className:'' })
        const endIcon   = window.L.divIcon({ html: `<div style="background:#ff4757;width:14px;height:14px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 10px #ff4757"></div>`, iconSize:[14,14], iconAnchor:[7,7], className:'' })
        const m1 = window.L.marker([from.lat, from.lon], { icon: startIcon }); m1._isMarker = true; m1.addTo(map).bindPopup(`<b style="color:#00ff9d">Start: ${routeData.start}</b>`)
        const m2 = window.L.marker([to.lat,   to.lon],   { icon: endIcon });   m2._isMarker = true; m2.addTo(map).bindPopup(`<b style="color:#ff4757">End: ${routeData.end}</b>`)
        map.fitBounds(poly.getBounds(), { padding: [40, 40] })
        setStatus('')
      })
    })
  }, [mapReady, routeData])

  // Traffic points
  useEffect(() => {
    if (!mapReady || !trafficPoints.length) return
    const map = mapInstanceRef.current
    map.eachLayer(l => { if (l._isTraffic) map.removeLayer(l) })
    trafficPoints.forEach(async (pt) => {
      const coord = await geocode(pt.location).catch(() => null)
      if (!coord) return
      const color = levelColor[(pt.level || '').toUpperCase()] || '#888'
      const icon = window.L.divIcon({
        html: `<div style="width:12px;height:12px;background:${color};border-radius:50%;border:2px solid rgba(255,255,255,0.6);box-shadow:0 0 8px ${color}"></div>`,
        iconSize: [12, 12], iconAnchor: [6, 6], className: ''
      })
      const m = window.L.marker([coord.lat, coord.lon], { icon })
      m._isTraffic = true
      m.addTo(map).bindPopup(`<b style="color:${color}">${pt.location}</b><br><span style="color:${color}">${(pt.level || '').toUpperCase()}</span>`)
    })
  }, [mapReady, trafficPoints])

  return (
    <div className="map-container">
      {status && <div className="map-status"><span className="spinner" style={{width:14,height:14}}/> {status}</div>}
      <div ref={mapRef} className="map-inner" />
    </div>
  )
}
