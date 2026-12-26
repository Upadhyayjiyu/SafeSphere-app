import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { ShieldCheck, Clock } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminAPI.getAuditLogs()
      .then((res) => setLogs(res.data || []))
      .catch((err) => console.error('Failed to load audit logs:', err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-purple-400" />
          <span>System Administrative Audit Trail</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Immutable audit logs of administrative actions, moderation events, and role updates</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3 text-xs">
        {logs.length > 0 ? (
          <div className="space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-indigo-400">{log.action}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                      Target: {log.target_type} #{log.target_id}
                    </span>
                  </div>
                  <p className="text-slate-300">{log.details}</p>
                </div>

                <div className="text-right text-[10px] text-slate-500 font-mono">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic py-4">No audit logs recorded yet.</p>
        )}
      </div>
    </div>
  );
}
