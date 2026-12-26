import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Cpu, Database, Lock, ExternalLink, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">SafeSphere</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-Powered Personal Safety & Location Risk Prediction Platform. Providing explainable real-time safety intelligence for everyday travel.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>FastAPI & Scikit-learn Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/dashboard" className="hover:text-indigo-400 transition-colors">User Dashboard</Link></li>
              <li><Link to="/map" className="hover:text-indigo-400 transition-colors">Interactive Safety Map</Link></li>
              <li><Link to="/routes" className="hover:text-indigo-400 transition-colors">Route Safety Planner</Link></li>
              <li><Link to="/incidents" className="hover:text-indigo-400 transition-colors">Report Incident</Link></li>
              <li><Link to="/emergency" className="hover:text-indigo-400 transition-colors">Emergency Assistance</Link></li>
            </ul>
          </div>

          {/* Machine Learning & Dataset */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">AI & Methodology</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/how-it-works" className="hover:text-indigo-400 transition-colors">ML Risk Pipeline</Link></li>
              <li><Link to="/how-it-works#explainability" className="hover:text-indigo-400 transition-colors">Explainable AI (XAI)</Link></li>
              <li><Link to="/how-it-works#dbscan" className="hover:text-indigo-400 transition-colors">DBSCAN Clustering</Link></li>
              <li><Link to="/about#dataset" className="hover:text-indigo-400 transition-colors">Dataset Methodology</Link></li>
              <li><Link to="/privacy" className="hover:text-indigo-400 transition-colors">Privacy & Security</Link></li>
            </ul>
          </div>

          {/* Ethical Disclaimer */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Safety Disclaimer</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800">
              SafeSphere provides risk predictions derived from historical incident density and time features. It does <strong>not</strong> guarantee safety or predict crime with 100% certainty. Always exercise personal situational awareness.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} SafeSphere.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/about" className="hover:text-white transition-colors">About Project</Link>
            <a href="/api/v1/docs" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white transition-colors">
              <span>OpenAPI Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
