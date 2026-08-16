import React, { useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function ClickHandler({ onPick }) {
  useMapEvents({ click(e) { onPick(e.latlng) } })
  return null
}

export default function LocationPicker({ lat, lng, onChange, height = '320px' }) {
  const [position, setPosition] = useState(lat && lng ? [lat, lng] : [26.8467, 80.9462])

  function handlePick(latlng) {
    const next = [latlng.lat, latlng.lng]
    setPosition(next)
    onChange({ lat: latlng.lat, lng: latlng.lng })
  }

  return (
    <div style={{ height }} className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <MapContainer center={position} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler onPick={handlePick} />
        <Marker position={position} />
      </MapContainer>
    </div>
  )
}
