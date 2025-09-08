import React, { useMemo, useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import reports from '../data/reports'

// Fix Leaflet default icon for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Cache for colored DivIcons so we don't recreate icons on every render
const divIconCache = new Map()
function getDivIcon(color) {
  if (!color) color = '#3b82f6'
  if (divIconCache.has(color)) return divIconCache.get(color)
  const html = `
    <div style="display:flex;align-items:center;flex-direction:column;cursor:pointer;">
      <div style="background:${color};width:26px;height:26px;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.25);border:3px solid white"></div>
      <div style="width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:12px solid ${color};margin-top:-2px"></div>
    </div>
  `
  const icon = L.divIcon({ html, className: '', iconSize: [26, 38], iconAnchor: [13, 38], popupAnchor: [0, -38] })
  divIconCache.set(color, icon)
  return icon
}

function FitBounds({ bounds }) {
  const map = useMap()
  useEffect(() => {
    if (!bounds || bounds.length === 0) return
    map.fitBounds(bounds, { padding: [50, 50] })
  }, [map, bounds])
  return null
}

export default function MapView() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [urgency, setUrgency] = useState('all')

  // map marker color by urgency
  const getColorForUrgency = (u) => {
    if (!u) return '#3b82f6' // blue fallback
    const key = String(u).toLowerCase()
    if (key === 'high') return '#ef4444' // red
    if (key === 'medium') return '#f59e0b' // amber
    if (key === 'low') return '#10b981' // green
    return '#3b82f6'
  }

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch =
        search === '' ||
        String(r.id).toLowerCase().includes(search.toLowerCase()) ||
        (r.location && r.location.toLowerCase().includes(search.toLowerCase()))

      const matchesCategory = category === 'all' || r.category.toLowerCase() === category

      const statusMap = { all: 'all', received: 'Received', 'in-progress': 'In Progress', resolved: 'Resolved' }
      const matchesStatus = status === 'all' || r.status === statusMap[status]

      const urgencyMap = { all: 'all', low: 'Low', medium: 'Medium', high: 'High' }
      const matchesUrgency = urgency === 'all' || r.urgency === urgencyMap[urgency]

      return matchesSearch && matchesCategory && matchesStatus && matchesUrgency
    })
  }, [search, category, status, urgency])

  // counts for legend (based on currently visible markers)
  const legendCounts = useMemo(() => {
    const c = { high: 0, medium: 0, low: 0, resolved: 0 }
    filtered.forEach((r) => {
      const u = (r.urgency || '').toLowerCase()
      if (u === 'high') c.high++
      else if (u === 'medium') c.medium++
      else if (u === 'low') c.low++
      if (r.status && r.status.toLowerCase() === 'resolved') c.resolved++
    })
    return c
  }, [filtered])

  const bounds = useMemo(() => filtered.map((r) => [r.lat, r.lng]), [filtered])
  const center = reports.length > 0 ? [reports[0].lat, reports[0].lng] : [0, 0]

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-semibold">Map View</h2>
          <p className="text-sm text-gray-500">Interactive map showing all reported issues</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 border rounded bg-white">Layers</button>
          <button className="px-3 py-2 border rounded bg-white">Full Screen</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="space-y-4 lg:col-span-1">
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="font-medium">Search</h3>
            </div>
            <input
              className="w-full border border-gray-200 rounded px-3 py-2"
              placeholder="Search by location or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <h3 className="font-medium">Filters</h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Category</label>
                <select className="w-full border border-gray-200 rounded px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="all">All Categories</option>
                  <option value="pothole">Pothole</option>
                  <option value="streetlight">Streetlight</option>
                  <option value="garbage">Garbage</option>
                  <option value="water">Water</option>
                  <option value="sewer">Sewer</option>
                  <option value="trees">Trees</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Status</label>
                <select className="w-full border border-gray-200 rounded px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="received">Received</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Urgency</label>
                <select className="w-full border border-gray-200 rounded px-3 py-2" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                  <option value="all">All Urgencies</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  className="w-full border rounded px-3 py-2 text-sm text-gray-700"
                  onClick={() => {
                    setSearch('');
                    setCategory('all');
                    setStatus('all');
                    setUrgency('all');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h3 className="font-medium mb-3">Legend</h3>
            <ul className="space-y-3">
              <li className={`flex items-center gap-3 ${legendCounts.high === 0 ? 'opacity-50' : ''}`}>
                <span style={{ width: 12, height: 12, background: getColorForUrgency('High'), borderRadius: 9999, display: 'inline-block' }} />
                <span className="text-sm text-gray-700">High Priority {legendCounts.high === 0 ? <span className="text-xs text-gray-400 ml-2">(none on map)</span> : null}</span>
              </li>
              <li className={`flex items-center gap-3 ${legendCounts.medium === 0 ? 'opacity-50' : ''}`}>
                <span style={{ width: 12, height: 12, background: getColorForUrgency('Medium'), borderRadius: 9999, display: 'inline-block' }} />
                <span className="text-sm text-gray-700">Medium Priority {legendCounts.medium === 0 ? <span className="text-xs text-gray-400 ml-2">(none on map)</span> : null}</span>
              </li>
              <li className={`flex items-center gap-3 ${legendCounts.low === 0 ? 'opacity-50' : ''}`}>
                <span style={{ width: 12, height: 12, background: getColorForUrgency('Low'), borderRadius: 9999, display: 'inline-block' }} />
                <span className="text-sm text-gray-700">Low Priority {legendCounts.low === 0 ? <span className="text-xs text-gray-400 ml-2">(none on map)</span> : null}</span>
              </li>
              <li className={`flex items-center gap-3 ${legendCounts.resolved === 0 ? 'opacity-50' : ''}`}>
                <span style={{ width: 12, height: 12, background: '#10b981', borderRadius: 9999, display: 'inline-block' }} />
                <span className="text-sm text-gray-700">Resolved {legendCounts.resolved === 0 ? <span className="text-xs text-gray-400 ml-2">(none on map)</span> : null}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-gray-50 rounded-lg shadow h-[640px] overflow-hidden">
            <MapContainer
              className="h-full w-full"
              center={center}
              zoom={13}
              scrollWheelZoom={true}
              zoomControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <ZoomControl position="topright" />
              <FitBounds bounds={bounds} />
              {filtered.map((r) => {
                const color = getColorForUrgency(r.urgency)
                const icon = getDivIcon(color)
                return (
                  <Marker key={r.id} position={[r.lat, r.lng]} icon={icon}>
                    <Popup>
                      <div className="min-w-[220px]">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold">{r.id} — {r.category}</div>
                            <div className="text-sm text-gray-600">{r.location}</div>
                          </div>
                          <div className="text-xs text-gray-500">{r.date}</div>
                        </div>
                        <div className="text-sm mt-2">{r.description}</div>
                        <div className="text-xs text-gray-500 mt-3">Status: <span className="font-medium">{r.status}</span></div>
                        <div className="text-xs text-gray-500">Urgency: <span className="font-medium">{r.urgency}</span></div>
                        {r.assignedTo && <div className="text-xs text-gray-500 mt-2">Assigned: {r.assignedTo}</div>}
                        {r.citizen && <div className="text-xs text-gray-500">Reported by: {r.citizen}</div>}
                      </div>
                    </Popup>
                  </Marker>
                )
              })}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
