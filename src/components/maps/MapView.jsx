import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES, PRIORITY_META } from '../../constants'
import PriorityBadge from '../ui/PriorityBadge'
import StatusBadge from '../ui/StatusBadge'
import Button from '../ui/Button'

// Fix default marker icons (Vite bundling quirk with Leaflet)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const PRIORITY_COLORS = { LOW: '#94a3b8', MEDIUM: '#f59e0b', HIGH: '#f97316', CRITICAL: '#ef4444' }

function priorityIcon(priority) {
  const color = PRIORITY_COLORS[priority] || '#3956e3'
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  })
}

function FitBounds({ issues }) {
  const map = useMap()
  useEffect(() => {
    if (!issues.length) return
    const bounds = L.latLngBounds(issues.map((i) => [i.latitude, i.longitude]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 })
  }, [issues, map])
  return null
}

export default function MapView({ issues = [], center = [26.8467, 80.9462], zoom = 6, height = '100%', fitToIssues = true }) {
  const navigate = useNavigate()
  const categoryName = (issue) => issue.categoryName || CATEGORIES.find((c) => c.id === issue.category)?.name || issue.category

  return (
    <div style={{ height }} className="overflow-hidden rounded-2xl">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {fitToIssues && <FitBounds issues={issues} />}
        {issues.map((issue) => (
          <Marker key={issue.id} position={[issue.latitude, issue.longitude]} icon={priorityIcon(issue.priority)}>
            <Popup>
              <div className="w-56 p-3">
                <p className="font-mono text-xs font-semibold text-civic-600">{issue.id}</p>
                <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">{issue.title}</p>
                <p className="mt-1 text-xs text-slate-500">{categoryName(issue)} · {issue.city}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                </div>
                <Button size="sm" className="mt-3 w-full" onClick={() => navigate(`/issue/${issue.id}`)}>View Details</Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
