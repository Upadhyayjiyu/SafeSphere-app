import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, ShieldCheck, Calendar, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <User className="w-6 h-6 text-indigo-400" />
          <span>User Profile</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage account credentials and role authorization</p>
      </div>

      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6 text-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white text-2xl font-extrabold shadow-xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <p className="text-slate-400 text-xs">{user.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              Role: {user.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">Account Status</span>
            <p className="text-emerald-400 font-bold">Active & Verified</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">Member Since</span>
            <p className="text-white font-bold">{new Date(user.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="pt-2 flex gap-3">
          <Link
            to="/privacy-settings"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5"
          >
            <Lock className="w-4 h-4 text-indigo-400" />
            <span>Privacy & Controls</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
