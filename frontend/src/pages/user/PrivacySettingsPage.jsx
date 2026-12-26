import React, { useState } from 'react';
import { privacyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Lock, Download, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';

export default function PrivacySettingsPage() {
  const { logout } = useAuth();
  const [locationPerm, setLocationPerm] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await privacyAPI.exportData();
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "safesphere_user_data_export.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      alert('Error exporting user data bundle.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('CRITICAL WARNING: Permanently delete account and anonymize incident data? This action cannot be undone.')) {
      setDeleting(true);
      try {
        await privacyAPI.deleteAccount();
        alert('Account deleted and data anonymized successfully.');
        logout();
      } catch (err) {
        alert('Failed to delete account.');
      } finally {
        setDeleting(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Lock className="w-6 h-6 text-indigo-400" />
          <span>Privacy Settings & Data Ownership</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage geolocation permissions, export personal data, or anonymize account</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 text-xs">
        
        {/* Toggle Permissions */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div>
            <h4 className="font-bold text-white text-sm">Real-Time Geolocation Tracking</h4>
            <p className="text-slate-400">Allow SafeSphere to request device location for instant safety scores</p>
          </div>
          <button
            onClick={() => setLocationPerm(!locationPerm)}
            className={`w-12 h-6 rounded-full transition-colors relative p-1 ${locationPerm ? 'bg-indigo-600' : 'bg-slate-700'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${locationPerm ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>

        {/* Data Export */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div>
            <h4 className="font-bold text-white text-sm">Export Complete Personal Data Bundle</h4>
            <p className="text-slate-400">Download JSON bundle containing profile, emergency contacts, reported incidents, and risk queries</p>
          </div>
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Generating...' : 'Export JSON Data'}</span>
          </button>
        </div>

        {/* Delete Account */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
          <div>
            <h4 className="font-bold text-white text-sm">Permanently Delete Account</h4>
            <p className="text-slate-400">Purge profile & emergency contacts, anonymize reported incident data</p>
          </div>
          <button
            onClick={handleDeleteAccount}
            disabled={deleting}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-rose-600/30"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? 'Deleting...' : 'Delete Account'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
