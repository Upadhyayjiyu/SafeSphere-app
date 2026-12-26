import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { incidentsAPI, hotspotsAPI } from '../../services/api';
import SafetyMap from '../../components/SafetyMap';
import { MapPin, Sliders, Filter, Layers, Flame, AlertOctagon } from 'lucide-react';

export default function SafetyMapPage() {
  const { currentLocation } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [epsKm, setEpsKm] = useState(0.5);
  const [loading, setLoading] = useState(true);

  const loadMapData = async () => {
    setLoading(true);
    try {
      const [incRes, hsRes] = await Promise.all([
        incidentsAPI.list('VERIFIED'),
        hotspotsAPI.getHotspots(epsKm, 5)
      ]);
      setIncidents(incRes.data || []);
      setHotspots(hsRes.data || []);
    } catch (err) {
      console.error('Failed to load safety map data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMapData();
  }, [epsKm]);

  const filteredIncidents = incidents.filter(i => {
    if (severityFilter === 'ALL') return true;
    return i.severity === severityFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* HEADER & FILTER CONTROL BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <MapPin className="w-6 h-6 text-indigo-400" />
            <span>Interactive Safety Map & DBSCAN Hotspots</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Displaying {filteredIncidents.length} verified incident markers and {hotspots.length} DBSCAN crime clusters
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Severity Filter</label>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="HIGH">High Only</option>
              <option value="MEDIUM">Medium Only</option>
              <option value="LOW">Low Only</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-semibold">DBSCAN Epsilon: {epsKm} km</label>
            <input
              type="range"
              min="0.2"
              max="1.5"
              step="0.1"
              value={epsKm}
              onChange={(e) => setEpsKm(parseFloat(e.target.value))}
              className="w-32 accent-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* FULLSCREEN MAP CONTAINER */}
      <SafetyMap
        center={[currentLocation.lat, currentLocation.lng]}
        zoom={13}
        incidents={filteredIncidents}
        hotspots={hotspots}
        height="600px"
      />
    </div>
  );
}
