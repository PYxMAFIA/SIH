import React, { useRef, useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// Fix default icon paths (required for many bundlers)
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Create an explicit default icon to ensure assets resolve correctly under Vite
const defaultIcon = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
})

// Apply as the default marker icon for safety
L.Marker.prototype.options.icon = defaultIcon

// Small DivIcon cache and factory for compact colored pin (used in dashboard preview)
const smallDivIconCache = new Map()
function getSmallDivIcon(color) {
  const key = color || '#3b82f6'
  if (smallDivIconCache.has(key)) return smallDivIconCache.get(key)
  const html = `
    <div style="display:flex;align-items:center;flex-direction:column;cursor:pointer;">
      <div style="background:${key};width:18px;height:18px;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,0.2);border:3px solid white"></div>
      <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid ${key};margin-top:-2px"></div>
    </div>
  `
  const icon = L.divIcon({ html, className: '', iconSize: [18, 26], iconAnchor: [9, 26], popupAnchor: [0, -22] })
  smallDivIconCache.set(key, icon)
  return icon
}

const mockMarkers = [
  { id: 1, title: 'Pothole', position: [28.745596762245867, 77.11708442201508] },
  { id: 2, title: 'Streetlight', position: [28.74175275136897, 77.11985642369343] },
  { id: 3, title: 'Garbage', position: [28.745596762245867, 77.11708442201508] },
]

export default function IssueMap({ markers = mockMarkers, center = [28.745596762245867, 77.11708442201508], zoom = 13 }) {
  const mapRef = useRef(null)
  const [mounted, setMounted] = useState(false)
  const containerIdRef = useRef(`issue-map-${Math.random().toString(36).slice(2, 9)}`)

  useEffect(() => {
  // mark mounted on client to avoid rendering MapContainer during React StrictMode double-mount
  setMounted(true)

    return () => {
      // cleanup map instance on unmount to avoid "Map container is already initialized" in React StrictMode
      if (mapRef.current) {
        try {
          mapRef.current.remove()
        } catch (e) {
          // ignore remove errors
        }
        mapRef.current = null
      }
    }
  }, [])

  if (!mounted) {
    return <div className="w-full h-64 rounded-md bg-gray-100" />
  }

  return (
    <MapContainer
      id={containerIdRef.current}
      center={center}
      zoom={zoom}
      className="w-full h-64 rounded-md"
      scrollWheelZoom={false}
      whenCreated={(map) => {
        // If a previous map instance somehow still exists, remove it first.
        if (mapRef.current) {
          try {
            mapRef.current.remove()
          } catch (e) {
            // ignore
          }
          mapRef.current = null
        }

        mapRef.current = map
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((m) => {
        const icon = m.color ? getSmallDivIcon(m.color) : defaultIcon
        return (
          <Marker key={m.id} position={m.position} icon={icon}>
            <Popup>
              <div className="font-medium">{m.title}</div>
              <div className="text-xs text-gray-500">Reported location</div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
