import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix Default Leaflet Marker Icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icon Creators
const createCustomIcon = (color) => {
  return new L.DivIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

const userLocationIcon = new L.DivIcon({
  className: 'user-pin-marker',
  html: `<div style="background-color: #6366f1; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #6366f1;"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

// Component to handle map clicks and emit lat/lng
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function SafetyMap({
  center = [40.7128, -74.0060],
  zoom = 13,
  incidents = [],
  hotspots = [],
  routes = [],
  selectedLocation = null,
  onLocationSelect = null,
  height = '450px'
}) {
  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': default: return '#10b981';
    }
  };

  return (
    <div style={{ height: height }} className="w-full rounded-2xl overflow-hidden border border-slate-800 relative z-10 shadow-2xl">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        {/* CartoDB Dark Tile Layer for sleek dark design */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://openstreetmap.org">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <MapClickHandler onLocationSelect={onLocationSelect} />

        {/* Selected Inspection Marker */}
        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={userLocationIcon}>
            <Popup>
              <div className="text-xs p-1">
                <span className="font-bold text-indigo-400 block mb-1">🎯 Selected Target Location</span>
                <p className="text-slate-300">Lat: {selectedLocation.lat.toFixed(4)}</p>
                <p className="text-slate-300">Lng: {selectedLocation.lng.toFixed(4)}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Verified Incident Markers */}
        {incidents.map((inc, idx) => (
          <Marker
            key={idx}
            position={[inc.latitude, inc.longitude]}
            icon={createCustomIcon(getSeverityColor(inc.severity))}
          >
            <Popup>
              <div className="text-xs p-1 max-w-[200px]">
                <span className="font-bold text-rose-400 block mb-0.5">{inc.incident_type}</span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {inc.severity} Severity
                </span>
                <p className="text-slate-300 mt-1.5 leading-snug">{inc.description || 'Verified incident record.'}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* DBSCAN Hotspot Circles */}
        {hotspots.map((spot, idx) => (
          <Circle
            key={idx}
            center={[spot.center_latitude, spot.center_longitude]}
            radius={spot.radius_km * 1000}
            pathOptions={{
              color: spot.risk_level === 'CRITICAL' ? '#ef4444' : '#f97316',
              fillColor: spot.risk_level === 'CRITICAL' ? '#ef4444' : '#f97316',
              fillOpacity: 0.22,
              weight: 2,
              dashArray: '4, 4'
            }}
          >
            <Popup>
              <div className="text-xs p-1">
                <span className="font-bold text-amber-400 block">🔥 DBSCAN Crime Hotspot #{spot.cluster_id}</span>
                <p className="text-slate-300 font-medium mt-1">Dominant: {spot.dominant_crime_type}</p>
                <p className="text-slate-400 text-[11px]">Incidents in Cluster: {spot.incident_count}</p>
                <p className="text-slate-400 text-[11px]">Radius: {spot.radius_km} km</p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Route Polylines */}
        {routes.map((route, idx) => {
          const latlngs = route.waypoints.map(w => [w.lat, w.lng]);
          const isRec = route.is_recommended;
          return (
            <Polyline
              key={idx}
              positions={latlngs}
              pathOptions={{
                color: isRec ? '#10b981' : '#64748b',
                weight: isRec ? 5 : 3,
                dashArray: isRec ? null : '6, 6',
                opacity: isRec ? 0.9 : 0.6
              }}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}
