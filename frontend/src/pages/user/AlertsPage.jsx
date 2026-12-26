import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../../services/api';
import { Bell, CheckCircle, ShieldAlert, AlertTriangle, Filter } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const res = await alertsAPI.list();
      setAlerts(res.data || []);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await alertsAPI.markRead(id);
      fetchAlerts();
    } catch (err) {
      console.error('Error marking alert read:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Bell className="w-6 h-6 text-amber-400" />
          <span>Location Safety Alerts & Warnings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Geo-fence risk notifications and historical safety warnings</p>
      </div>

      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`glass-panel p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                alert.is_read ? 'border-slate-800 opacity-70' : 'border-amber-500/40 bg-amber-500/5'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white">{alert.alert_type}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    alert.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                <div className="text-[10px] text-slate-500 font-mono">
                  {new Date(alert.created_at).toLocaleString()}
                </div>
              </div>

              {!alert.is_read && (
                <button
                  onClick={() => handleMarkRead(alert.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 shrink-0 flex items-center gap-1"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Mark Read</span>
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="glass-panel p-8 rounded-3xl text-center text-xs text-slate-500 italic">
            No active safety alerts recorded.
          </div>
        )}
      </div>
    </div>
  );
}
