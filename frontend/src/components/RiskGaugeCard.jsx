import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Zap, MapPin, Clock } from 'lucide-react';

export default function RiskGaugeCard({ riskData }) {
  if (!riskData) {
    return (
      <div className="glass-panel p-6 rounded-2xl animate-pulse flex flex-col items-center justify-center min-h-[220px]">
        <div className="w-12 h-12 bg-slate-800 rounded-full mb-3"></div>
        <div className="h-4 w-32 bg-slate-800 rounded mb-2"></div>
        <div className="h-3 w-48 bg-slate-800 rounded"></div>
      </div>
    );
  }

  const {
    risk_score = 0,
    safety_score = 100,
    risk_level = 'LOW',
    latitude,
    longitude,
    predicted_time,
    nearby_incident_count_500m = 0
  } = riskData;

  const getRiskTheme = (level) => {
    switch (level) {
      case 'LOW':
        return {
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          barColor: 'bg-emerald-500',
          icon: ShieldCheck,
          label: 'LOW RISK',
          action: 'Standard safety awareness recommended. Main routes remain clear.'
        };
      case 'MODERATE':
        return {
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          barColor: 'bg-amber-500',
          icon: AlertTriangle,
          label: 'MODERATE RISK',
          action: 'Stay vigilant. Prefer well-lit streets and keep emergency contacts handy.'
        };
      case 'HIGH':
        return {
          color: 'text-orange-400',
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/30',
          barColor: 'bg-orange-500',
          icon: ShieldAlert,
          label: 'HIGH RISK',
          action: 'Elevated historical incidents nearby. Share live location with contacts.'
        };
      case 'CRITICAL':
      default:
        return {
          color: 'text-rose-400',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          barColor: 'bg-rose-500',
          icon: Zap,
          label: 'CRITICAL RISK',
          action: 'High incident density zone! Consider rerouting via Safe Route Planner immediately.'
        };
    }
  };

  const theme = getRiskTheme(risk_level);
  const StatusIcon = theme.icon;

  return (
    <div className={`glass-panel p-6 rounded-2xl border ${theme.border} relative overflow-hidden`}>
      {/* Background Accent Blur */}
      <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl opacity-20 ${theme.barColor}`}></div>

      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Current Safety Score</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold text-white">{safety_score}</span>
            <span className="text-sm font-medium text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Risk Level Badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${theme.bg} ${theme.border} ${theme.color}`}>
          <StatusIcon className="w-4 h-4 animate-pulse" />
          <span>{theme.label}</span>
        </div>
      </div>

      {/* Animated Gauge Bar */}
      <div className="space-y-1.5 mb-5">
        <div className="flex justify-between text-[11px] font-medium text-slate-400">
          <span>Predicted Risk Score: <strong className={theme.color}>{risk_score} / 100</strong></span>
          <span>500m Incidents: <strong>{nearby_incident_count_500m}</strong></span>
        </div>
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${theme.barColor}`}
            style={{ width: `${risk_score}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>0 (Low)</span>
          <span>25 (Mod)</span>
          <span>50 (High)</span>
          <span>100 (Critical)</span>
        </div>
      </div>

      {/* Action Recommendation */}
      <div className={`p-3 rounded-xl ${theme.bg} border ${theme.border} text-xs ${theme.color} flex items-start gap-2.5`}>
        <StatusIcon className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Recommended Precaution:</span>
          <p className="text-slate-300 mt-0.5 leading-snug">{theme.action}</p>
        </div>
      </div>

      {/* Coordinates & Time */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-indigo-400" />
          <span>{latitude ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : 'Location Selected'}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>{predicted_time ? new Date(predicted_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live'}</span>
        </div>
      </div>
    </div>
  );
}
