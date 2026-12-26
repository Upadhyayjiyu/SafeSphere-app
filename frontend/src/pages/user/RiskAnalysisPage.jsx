import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { riskAPI, incidentsAPI } from '../../services/api';
import RiskGaugeCard from '../../components/RiskGaugeCard';
import XAIExplanationCard from '../../components/XAIExplanationCard';
import SafetyMap from '../../components/SafetyMap';
import { MapPin, Search, Calendar, Clock, RefreshCw, Sparkles } from 'lucide-react';

export default function RiskAnalysisPage() {
  const { currentLocation } = useAuth();
  
  const [lat, setLat] = useState(currentLocation.lat);
  const [lng, setLng] = useState(currentLocation.lng);
  const [selectedTime, setSelectedTime] = useState('');
  
  const [riskResult, setRiskResult] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleRunAnalysis = async (targetLat, targetLng) => {
    setLoading(true);
    try {
      const dt = selectedTime ? new Date(selectedTime) : null;
      const [res, incRes] = await Promise.all([
        riskAPI.predict(targetLat, targetLng, dt),
        incidentsAPI.list('VERIFIED', targetLat, targetLng)
      ]);
      setRiskResult(res.data);
      setIncidents(incRes.data || []);
    } catch (err) {
      console.error('Risk analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleRunAnalysis(lat, lng);
  }, []);

  const handleMapLocationSelect = (newLat, newLng) => {
    setLat(newLat);
    setLng(newLng);
    handleRunAnalysis(newLat, newLng);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Location Risk Analysis & AI Diagnosis</h1>
        <p className="text-xs text-slate-400 mt-1">Specify target coordinates or click anywhere on map to compute real-time risk score</p>
      </div>

      {/* SEARCH / INPUT BAR */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-xs">
        <div>
          <label className="block font-semibold text-slate-300 mb-1">Latitude</label>
          <input
            type="number"
            step="0.0001"
            value={lat}
            onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Longitude</label>
          <input
            type="number"
            step="0.0001"
            value={lng}
            onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Simulated Date & Time (Optional)</label>
          <input
            type="datetime-local"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
        </div>

        <button
          onClick={() => handleRunAnalysis(lat, lng)}
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'Analyzing...' : 'Run Risk Analysis'}</span>
        </button>
      </div>

      {/* RESULTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RiskGaugeCard riskData={riskResult} />
        <XAIExplanationCard explanations={riskResult?.explanations} modelVersion={riskResult?.model_version} />
      </div>

      {/* MAP SELECTION */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-400" />
          <span>Click Map Pin to Inspect Any Location</span>
        </h3>

        <SafetyMap
          center={[lat, lng]}
          zoom={13}
          incidents={incidents}
          selectedLocation={{ lat, lng }}
          onLocationSelect={handleMapLocationSelect}
          height="450px"
        />
      </div>
    </div>
  );
}
