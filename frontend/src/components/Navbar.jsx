import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  MapPin,
  Navigation,
  FileText,
  Bell,
  PhoneCall,
  Shield,
  UserCheck,
  LogOut,
  LogIn,
  UserPlus,
  Sliders,
  Menu,
  X,
  Sparkles,
  Info,
  Lock
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, demoMode, toggleDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Shield },
    { name: 'Safety Map', path: '/map', icon: MapPin },
    { name: 'Route Planner', path: '/routes', icon: Navigation },
    { name: 'Report Incident', path: '/incidents', icon: FileText },
    { name: 'Alerts', path: '/alerts', icon: Bell },
    { name: 'Emergency SOS', path: '/emergency', icon: PhoneCall, highlight: true },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  SafeSphere
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wide font-medium">AI RISK INTELLIGENCE</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : link.highlight
                      ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${link.highlight ? 'text-rose-400 animate-pulse' : active ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Admin Nav Link if Role == ADMIN */}
            {user && user.role === 'ADMIN' && (
              <Link
                to="/admin"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  isActive('/admin')
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-purple-400 hover:bg-purple-500/10'
                }`}
              >
                <UserCheck className="w-4 h-4 text-purple-400" />
                <span>Admin Suite</span>
              </Link>
            )}
          </div>

          {/* Right Action Tools (Demo Toggle & Auth) */}
          <div className="hidden md:flex items-center gap-3">
            {/* Demo Mode Toggle */}
            <button
              onClick={toggleDemoMode}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                demoMode
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Toggle Simulated Demo Environment"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{demoMode ? 'Demo Mode ON' : 'Live Mode'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs font-medium text-slate-200 transition-colors"
                >
                  <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
                >
                  <LogIn className="w-4 h-4 text-indigo-400" />
                  <span>Log In</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-900/95 px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${
                  isActive(link.path) ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5 text-indigo-400" />
                <span>{link.name}</span>
              </Link>
            );
          })}
          {user && user.role === 'ADMIN' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-purple-400"
            >
              <UserCheck className="w-5 h-5" />
              <span>Admin Suite</span>
            </Link>
          )}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={toggleDemoMode}
              className="text-xs text-emerald-400 flex items-center gap-1"
            >
              <Sparkles className="w-4 h-4" />
              <span>Demo Mode: {demoMode ? 'ENABLED' : 'OFF'}</span>
            </button>
            {user ? (
              <button onClick={handleLogout} className="text-xs text-rose-400 flex items-center gap-1">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-xs text-indigo-400">Log In</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-xs bg-indigo-600 px-2 py-1 rounded text-white">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
