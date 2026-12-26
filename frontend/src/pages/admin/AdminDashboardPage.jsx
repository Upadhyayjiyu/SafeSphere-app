import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Flame,
  Activity,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';

const CATEGORY_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#ef4444', '#10b981'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((err) => console.error('Failed to load admin stats:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400">
        Loading Administrative Analytics...
      </div>
    );
  }

  const categoryChartData = Object.entries(stats.incidents_by_category || {}).map(([name, val]) => ({
    name,
    count: val
  }));

  const monthChartData = Object.entries(stats.incidents_by_month || {}).map(([month, val]) => ({
    month,
    incidents: val
  }));

  const riskChartData = Object.entries(stats.risk_distribution || {}).map(([name, val]) => ({
    name,
    val
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER & QUICK ADMIN NAV */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-purple-500/30">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-purple-400" />
            <span>Administrative Command Suite</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Platform monitoring, incident moderation queue, and system audit trail</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <Link to="/admin/incidents" className="px-3 py-2 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30">
            Moderation Queue ({stats.pending_incidents})
          </Link>
          <Link to="/admin/users" className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700">
            Manage Users
          </Link>
          <Link to="/admin/hotspots" className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700">
            DBSCAN Hotspots
          </Link>
          <Link to="/admin/audit-logs" className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700">
            Audit Logs
          </Link>
        </div>
      </div>

      {/* STAT CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Registered Users</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{stats.total_users}</div>
          <span className="text-[10px] text-emerald-400 font-bold">100% RBAC Enforced</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Incident Reports</span>
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{stats.total_incidents}</div>
          <span className="text-[10px] text-purple-400 font-bold">{stats.verified_incidents} Verified Incidents</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
            <span>Pending Moderation Queue</span>
            <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{stats.pending_incidents}</div>
          <Link to="/admin/incidents" className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1">
            <span>Review Pending Reports</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>DBSCAN High-Risk Zones</span>
            <Flame className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{stats.high_risk_clusters}</div>
          <span className="text-[10px] text-slate-400 font-bold">Haversine eps = 0.5km</span>
        </div>

      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Incidents by Category */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">Incidents by Crime Category</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} layout="vertical" margin={{ left: 40, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fontSize: 10 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Incident Trends */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">Monthly Incident Reports Trend</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px' }} />
                <Bar dataKey="incidents" fill="#a855f7" radius={[4, 4, 0, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
