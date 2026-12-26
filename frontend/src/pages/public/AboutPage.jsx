import React from 'react';
import { ShieldAlert, Cpu, Database, Lock, Server, Layers } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white">About SafeSphere</h1>
        <p className="text-sm text-slate-400 mt-2">Mission, System Architecture, and Ethical AI Safety Standards</p>
      </div>

      {/* Mission */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" />
          <span>Core Problem & Mission</span>
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          People often travel through unfamiliar locations without knowing how risky the area may be at a particular time. SafeSphere answers: <em>"How safe is my current location or planned route, and what should I do to travel more safely?"</em>
        </p>
        <p className="text-xs text-slate-300 leading-relaxed">
          By combining spatial incident density analysis, time-of-day features, machine learning risk regression, DBSCAN clustering, and transparent Explainable AI, SafeSphere empowers individuals with actionable personal safety intelligence.
        </p>
      </div>

      {/* Architecture Diagram Card */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          <span>Technical Architecture</span>
        </h2>

        <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-indigo-300 border border-slate-800 overflow-x-auto leading-relaxed">
          <pre>{`
  React 18 SPA (Vite + Tailwind CSS + Leaflet + Recharts)
                            │
                            ▼ REST API / JWT Bearer
             FastAPI Application (Python 3.10)
   ┌────────────────────────┼────────────────────────┐
   ▼                        ▼                        ▼
SQLAlchemy ORM      Scikit-learn ML Engine   Route Path Engine
MySQL / SQLite       Gradient Boosting (88.9%)  Safety Weighted
Normalized 3NF DB   XAI Feature Breakdown    DBSCAN Hotspots
          `}</pre>
        </div>
      </div>

      {/* Dataset & Methodology */}
      <div id="dataset" className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-purple-400" />
          <span>Dataset & Training Methodology</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-1">Spatial-Temporal Records</h4>
            <p className="text-slate-400">5,000+ geo-referenced incident logs spanning multi-city urban coordinates, crime categories, timestamps, and severity levels.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-1">Feature Engineering</h4>
            <p className="text-slate-400">Extracted BallTree 500m/1km incident counts, hour of day, day of week, weekend flags, night risk indicators, and weighted severity scores.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-1">Model Selection</h4>
            <p className="text-slate-400">Evaluated Random Forest vs Gradient Boosting Regressor on 80/20 train/test split. Gradient Boosting won with R² = 0.9835 and 88.9% classification accuracy.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-1">Explainable AI (XAI)</h4>
            <p className="text-slate-400">Calculates localized feature contribution weights to provide transparent explanations behind every predicted score.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
