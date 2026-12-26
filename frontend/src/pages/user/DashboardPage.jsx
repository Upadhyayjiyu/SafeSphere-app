import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { riskAPI, incidentsAPI, alertsAPI, hotspotsAPI } from '../../services/api';
import RiskGaugeCard from '../../components/RiskGaugeCard';
import XAIExplanationCard from '../../components/XAIExplanationCard';
import SafetyMap from '../../components/SafetyMap';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  MapPin,
  Clock,
  Bell,
  PhoneCall,
  Navigation,
  Sparkles,
  RefreshCw,
  Sliders,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const DEMO_CITIES = [
  { name: 'Lower Manhattan, NYC', lat: 40.7128, lng: -74.0060 },
  { name: 'Central London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Connaught Place, Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Downtown San Francisco', lat: 37.7749, lng: -122.4194 }
];

export default function DashboardPage() {
  const { currentLocation, setCurrentLocation, user } = useAuth();

  const [riskData, setRiskData] = useState(null);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async (lat, lng) => {
    setLoading(true);
    try {
      const [riskRes, timeSeriesRes, incRes, hsRes, alertsRes] = await Promise.all([
        riskAPI.predict(lat, lng),
        riskAPI.getTimeSeries(lat, lng),
        incidentsAPI.list('VERIFIED', lat, lng),
        hotspotsAPI.getHotspots(0.5, 5),
        alertsAPI.list()
      ]);

      setRiskData(riskRes.data);
      setTimeSeriesData(timeSeriesRes.data.hourly_forecast || []);
      setIncidents(incRes.data || []);
      setHotspots(hsRes.data || []);
      setAlerts(alertsRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard risk data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(currentLocation.lat, currentLocation.lng);
  }, [currentLocation]);

  const handleCitySelect = (city) => {
    setCurrentLocation({
      lat: city.lat,
      lng: city.lng,
      name: city.name
    });
  };

  const handleUseBrowserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            name: 'Current Device Geolocation'
          });
        },
        () => {
          alert('Geolocation access denied. Utilizing demo location fallback.');
        }
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">Location Safety Intelligence</h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">LIVE</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
            <span>Target Location: <strong className="text-slate-200">{currentLocation.name}</strong></span>
          </p>
        </div>

        {/* Location Picker Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleUseBrowserLocation}
            className="px-3 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold hover:bg-indigo-600/30 transition-all flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Use My Location</span>
          </button>

          <select
            onChange={(e) => {
              const selected = DEMO_CITIES.find(c => c.name === e.target.value);
              if (selected) handleCitySelect(selected);
            }}
            value={currentLocation.name}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none"
          >
            {DEMO_CITIES.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>

          <button
            onClick={() => fetchDashboardData(currentLocation.lat, currentLocation.lng)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
            title="Refresh Analysis"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* TOP GRID: Risk Gauge + Explainable AI Diagnosis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RiskGaugeCard riskData={riskData} />
        <XAIExplanationCard explanations={riskData?.explanations} modelVersion={riskData?.model_version} />
      </div>

      {/* MID GRID: 24-Hour Risk vs Time of Day Chart */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>24-Hour Risk Score vs. Time of Day</span>
            </h3>
            <p className="text-xs text-slate-400">Hourly predictive risk curve generated by Gradient Boosting pipeline</p>
          </div>

          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Night Risk Peak: 11:00 PM
          </span>
        </div>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="formatted_time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="risk_score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#riskGradient)" name="Predicted Risk Score" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BOTTOM GRID: Interactive Map & Quick Emergency / Action Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Map (2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span>Interactive Safety Map</span>
            </h3>
            <Link to="/map" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
              <span>Fullscreen Map & DBSCAN Hotspots</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <SafetyMap
            center={[currentLocation.lat, currentLocation.lng]}
            zoom={13}
            incidents={incidents}
            hotspots={hotspots}
            selectedLocation={currentLocation}
            height="400px"
          />
        </div>

        {/* Quick Emergency Action & Recent Alerts Side Panel */}
        <div className="space-y-6">
          
          {/* Quick Emergency Card */}
          <div className="glass-panel p-6 rounded-3xl border border-rose-500/30 bg-gradient-to-b from-rose-950/20 to-slate-900 space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-extrabold text-sm">
              <PhoneCall className="w-5 h-5 animate-bounce" />
              <span>Emergency Assistance</span>
            </div>
            <p className="text-xs text-slate-300">
              Need immediate help? Trigger instant emergency signal or manage contacts.
            </p>
            <Link
              to="/emergency"
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Open Emergency SOS Console</span>
            </Link>
          </div>

          {/* Recent Location Alerts */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Recent Location Alerts</span>
              </h4>
              <Link to="/alerts" className="text-[11px] text-indigo-400 hover:underline">View All</Link>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {alerts.length > 0 ? (
                alerts.slice(0, 3).map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-400">{a.alert_type}</span>
                      <span className="text-[10px] text-slate-500">{new Date(a.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-snug">{a.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic py-2">No active safety warnings for current zone.</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
