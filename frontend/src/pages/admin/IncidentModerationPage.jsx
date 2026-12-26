import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { CheckCircle2, XCircle, ShieldAlert, Filter, Clock, Eye } from 'lucide-react';

export default function IncidentModerationPage() {
  const [incidents, setIncidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [noteMap, setNoteMap] = useState({});

  const fetchQueue = async () => {
    try {
      const res = await adminAPI.getIncidentsQueue(statusFilter);
      setIncidents(res.data || []);
    } catch (err) {
      console.error('Error fetching moderation queue:', err);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [statusFilter]);

  const handleModerate = async (id, status) => {
    const note = noteMap[id] || 'Moderated via Admin Interface.';
    try {
      await adminAPI.moderateIncident(id, status, null, note);
      fetchQueue();
    } catch (err) {
      alert('Failed to moderate incident.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-purple-400" />
            <span>Incident Moderation Queue</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Review, verify, or reject community safety reports with audit logging</p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold"
          >
            <option value="PENDING">PENDING ONLY</option>
            <option value="VERIFIED">VERIFIED ONLY</option>
            <option value="REJECTED">REJECTED ONLY</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {incidents.length > 0 ? (
          incidents.map((inc) => (
            <div key={inc.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white">{inc.incident_type}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    inc.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    inc.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {inc.status}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                    Severity: {inc.severity}
                  </span>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  Reported: {new Date(inc.created_at).toLocaleString()}
                </span>
              </div>

              <p className="text-slate-300 text-xs leading-relaxed">{inc.description || 'No detailed description provided.'}</p>
              
              <div className="text-[11px] text-slate-400 font-mono bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                Location: {inc.location_name} (Lat: {inc.latitude.toFixed(4)}, Lng: {inc.longitude.toFixed(4)})
              </div>

              {inc.status === 'PENDING' && (
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="text"
                    placeholder="Administrative Moderation Note..."
                    value={noteMap[inc.id] || ''}
                    onChange={(e) => setNoteMap({ ...noteMap, [inc.id]: e.target.value })}
                    className="w-full sm:w-2/3 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  />
                  <div className="flex gap-2 w-full sm:w-1/3">
                    <button
                      onClick={() => handleModerate(inc.id, 'VERIFIED')}
                      className="w-1/2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1 shadow-lg shadow-emerald-600/30"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify</span>
                    </button>

                    <button
                      onClick={() => handleModerate(inc.id, 'REJECTED')}
                      className="w-1/2 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-1 shadow-lg shadow-rose-600/30"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="glass-panel p-8 rounded-3xl text-center text-xs text-slate-500 italic">
            No incidents matching filter ({statusFilter}).
          </div>
        )}
      </div>
    </div>
  );
}
