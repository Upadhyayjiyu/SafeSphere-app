import React from 'react';
import { Lock, ShieldCheck, Download, Trash2, UserX } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Privacy & Security Policies</h1>
        <p className="text-sm text-slate-400 mt-2">Zero-Tracking Principles, Data Control, and Anonymization Guarantees</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 text-xs text-slate-300 leading-relaxed">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-400" />
          <span>Location Privacy Guarantee</span>
        </h3>
        <p>
          SafeSphere processes location coordinates exclusively for calculating real-time safety scores, DBSCAN hotspot overlays, and route safety paths. Your raw location coordinates are never sold to third-party data brokers or advertisers.
        </p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 text-xs text-slate-300 leading-relaxed">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Download className="w-5 h-5 text-emerald-400" />
          <span>User Data Rights & Export</span>
        </h3>
        <p>
          Under our privacy controls, you retain 100% ownership of your data. You can download a complete JSON bundle of your profile, emergency contacts, reported incidents, risk prediction audit history, and route history at any time from your Privacy Settings.
        </p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 text-xs text-slate-300 leading-relaxed">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-rose-400" />
          <span>Account Deletion & Data Anonymization</span>
        </h3>
        <p>
          Deleting your account immediately purges your credentials and emergency contact records from the database, while permanently anonymizing any submitted incident reports so they cannot be linked back to your identity.
        </p>
      </div>
    </div>
  );
}
