import React, { useState } from 'react';
import { routesAPI } from '../../services/api';
import SafetyMap from '../../components/SafetyMap';
import { Navigation, ShieldCheck, AlertTriangle, Clock, MapPin, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export default function RoutePlannerPage() {
  const [originName, setOriginName] = useState('Times Square, NYC');
  const [originLat, setOriginLat] = useState(40.7580);
  const [originLng, setOriginLng] = useState(-73.9855);

  const [destName, setDestName] = useState('Central Park South, NYC');
  const [destLat, setDestLat] = useState(40.7829);
  const [destLng, setDestLng] = useState(-73.9654);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyzeRoutes = async () => {
    setLoading(true);
    try {
      const res = await routesAPI.analyze({
        origin_name: originName,
        destination_name: destName,
        origin_lat: originLat,
        origin_lng: originLng,
        dest_lat: destLat,
        dest_lng: destLng
      });
      setAnalysisResult(res.data);
    } catch (err) {
      console.error('Route analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPreset = (orig, oLat, oLng, dst, dLat, dLng) => {
    setOriginName(orig);
    setOriginLat(oLat);
    setOriginLng(oLng);
    setDestName(dst);
    setDestLat(dLat);
    setDestLng(dLng);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Navigation className="w-6 h-6 text-indigo-400" />
          <span>Safety-Aware Route Planner</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Evaluates candidate paths between origin and destination, scoring routes with safety risk, distance, and duration
        </p>
      </div>

      {/* INPUT FORM & DEMO PRESETS */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="space-y-2">
            <label className="block font-bold text-slate-300">Origin Location</label>
            <input
              type="text"
              value={originName}
              onChange={(e) => setOriginName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.0001"
                value={originLat}
                onChange={(e) => setOriginLat(parseFloat(e.target.value) || 0)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                placeholder="Lat"
              />
              <input
                type="number"
                step="0.0001"
                value={originLng}
                onChange={(e) => setOriginLng(parseFloat(e.target.value) || 0)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                placeholder="Lng"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-bold text-slate-300">Destination Location</label>
            <input
              type="text"
              value={destName}
              onChange={(e) => setDestName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.0001"
                value={destLat}
                onChange={(e) => setDestLat(parseFloat(e.target.value) || 0)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                placeholder="Lat"
              />
              <input
                type="number"
                step="0.0001"
                value={destLng}
                onChange={(e) => setDestLng(parseFloat(e.target.value) || 0)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                placeholder="Lng"
              />
            </div>
          </div>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>Presets:</span>
            <button
              onClick={() => handleDemoPreset('Times Square, NYC', 40.7580, -73.9855, 'Central Park, NYC', 40.7829, -73.9654)}
              type="button"
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium"
            >
              Times Sq ➔ Central Park
            </button>
            <button
              onClick={() => handleDemoPreset('Piccadilly, London', 51.5098, -0.1344, 'Hyde Park, London', 51.5072, -0.1657)}
              type="button"
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium"
            >
              London City Route
            </button>
          </div>

          <button
            onClick={handleAnalyzeRoutes}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Evaluating Safety Paths...' : 'Analyze Safety Routes'}</span>
          </button>
        </div>
      </div>

      {/* RESULTS DISPLAY */}
      {analysisResult && (
        <div className="space-y-6">
          
          {/* Scoring Formula Disclosure */}
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-mono">
            <strong>Formula:</strong> {analysisResult.scoring_formula}
          </div>

          {/* Route Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {analysisResult.routes.map((route, idx) => {
              const isRec = route.is_recommended;
              return (
                <div
                  key={idx}
                  className={`glass-panel p-6 rounded-3xl border transition-all ${
                    isRec
                      ? 'border-emerald-500/50 bg-gradient-to-b from-emerald-950/20 to-slate-900 ring-2 ring-emerald-500/30'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-white">{route.name}</span>
                    {isRec && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>RECOMMENDED</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-slate-400 text-xs">Safety Score</span>
                      <span className="text-2xl font-extrabold text-white">{route.safety_score} / 100</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl">
                      <div>Distance: <strong>{route.distance_km} km</strong></div>
                      <div>Duration: <strong>{route.duration_min} min</strong></div>
                      <div>Risk Level: <strong className={route.risk_level === 'LOW' ? 'text-emerald-400' : 'text-amber-400'}>{route.risk_level}</strong></div>
                      <div>Hazards: <strong>{route.hazard_zones_crossed}</strong></div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-snug">{route.summary}</p>
                </div>
              );
            })}
          </div>

          {/* Route Map Visualizer */}
          <SafetyMap
            center={[(originLat + destLat) / 2, (originLng + destLng) / 2]}
            zoom={12}
            routes={analysisResult.routes}
            height="450px"
          />
        </div>
      )}
    </div>
  );
}
