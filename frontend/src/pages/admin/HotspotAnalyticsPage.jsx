import React, { useState, useEffect } from 'react';
import { hotspotsAPI } from '../../services/api';
import { Flame, MapPin } from 'lucide-react';

export default function HotspotAnalyticsPage() {
  const [hotspots, setHotspots] = useState([]);

  useEffect(() => {
    hotspotsAPI.getHotspots(0.5, 5)
      .then((res) => setHotspots(res.data || []))
      .catch((err) => console.error('Failed to load hotspots:', err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Flame className="w-6 h-6 text-rose-500" />
          <span>DBSCAN Crime Hotspot Analytics</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Density-based spatial clusters discovered across historical incident logs</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3 text-xs">
        <div className="space-y-2">
          {hotspots.map((spot) => (
            <div key={spot.cluster_id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">Cluster #{spot.cluster_id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    spot.risk_level === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {spot.risk_level}
                  </span>
                </div>
                <p className="text-slate-400">Dominant Crime: <strong>{spot.dominant_crime_type}</strong></p>
              </div>

              <div className="text-right space-y-1 text-slate-300 font-mono">
                <div>Center: {spot.center_latitude.toFixed(4)}, {spot.center_longitude.toFixed(4)}</div>
                <div className="text-[11px] text-slate-400">Incidents: <strong>{spot.incident_count}</strong> | Radius: {spot.radius_km} km</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
