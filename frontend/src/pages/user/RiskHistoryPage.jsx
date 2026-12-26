import React, { useState, useEffect } from 'react';
import { riskAPI } from '../../services/api';
import { History, ShieldCheck, MapPin, Clock } from 'lucide-react';

export default function RiskHistoryPage() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    riskAPI.getHistory()
      .then((res) => setHistory(res.data || []))
      .catch((err) => console.error('Failed to load risk history:', err));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <History className="w-6 h-6 text-indigo-400" />
          <span>Risk Check Audit History</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Timeline of historical location safety checks</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
        {history.length > 0 ? (
          <div className="space-y-2">
            {history.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-400" />
                    <span className="font-bold text-white">Lat: {item.latitude.toFixed(4)}, Lng: {item.longitude.toFixed(4)}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Model v{item.model_version}</span>
                </div>

                <div className="text-right space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white text-sm">Safety Score: {item.safety_score}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.risk_level === 'LOW' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {item.risk_level}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">{new Date(item.created_at).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic py-4">No risk query history found.</p>
        )}
      </div>
    </div>
  );
}
