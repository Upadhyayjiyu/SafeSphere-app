import React, { useState, useEffect } from 'react';
import { incidentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SafetyMap from '../../components/SafetyMap';
import { FileText, Send, CheckCircle2, Clock, AlertTriangle, MapPin, Sparkles } from 'lucide-react';

export default function IncidentReportingPage() {
  const { currentLocation } = useAuth();

  const [incidentType, setIncidentType] = useState('Theft / Pickpocketing');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState(currentLocation.lat);
  const [lng, setLng] = useState(currentLocation.lng);
  const [locationName, setLocationName] = useState(currentLocation.name);
  const [severity, setSeverity] = useState('MEDIUM');

  const [myIncidents, setMyIncidents] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchMyReports = async () => {
    try {
      const res = await incidentsAPI.list('ALL');
      setMyIncidents(res.data || []);
    } catch (err) {
      console.error('Failed to fetch incident reports:', err);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage(null);
    try {
      await incidentsAPI.submit({
        incident_type: incidentType,
        description: description,
        latitude: lat,
        longitude: lng,
        location_name: locationName,
        severity: severity
      });

      setSuccessMessage('Incident report submitted successfully! Report has entered administrative moderation queue.');
      setDescription('');
      fetchMyReports();
    } catch (err) {
      alert('Failed to submit incident report.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMapPinClick = (newLat, newLng) => {
    setLat(newLat);
    setLng(newLng);
    setLocationName(`Selected Pin (${newLat.toFixed(4)}, ${newLng.toFixed(4)})`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-400" />
          <span>Incident Reporting & Moderation Protocol</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Submit community safety reports. All reports are verified by administrators before updating historical risk models.
        </p>
      </div>

      {/* WORKFLOW DISCLOSURE BANNER */}
      <div className="glass-panel p-4 rounded-2xl border border-indigo-500/20 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-4">
        <div className="flex items-center gap-2 font-bold text-indigo-300">
          <span>Moderation Protocol:</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">1. PENDING REPORT</span>
          <span>➔</span>
          <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">2. ADMIN REVIEW</span>
          <span>➔</span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">3. VERIFIED DATA</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* REPORT FORM */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
          <h3 className="text-base font-bold text-white mb-2">Submit New Safety Incident</h3>

          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Incident Category</label>
              <select
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                <option value="Theft / Pickpocketing">Theft / Pickpocketing</option>
                <option value="Vehicle Break-in">Vehicle Break-in</option>
                <option value="Harassment / Stalking">Harassment / Stalking</option>
                <option value="Assault / Physical Violence">Assault / Physical Violence</option>
                <option value="Robbery / Mugging">Robbery / Mugging</option>
                <option value="Suspicious Activity">Suspicious Activity / Unsafe Zone</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Severity Level</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
              >
                <option value="LOW">LOW (Minor Nuisance / Unlit Zone)</option>
                <option value="MEDIUM">MEDIUM (Property Theft / Harassment)</option>
                <option value="HIGH">HIGH (Robbery / Weapon Threat)</option>
                <option value="CRITICAL">CRITICAL (Physical Assault / Severe Violence)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details of the incident..."
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Incident Report'}</span>
            </button>
          </form>
        </div>

        {/* LOCATION SELECTOR MAP */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-400" />
            <span>Click Map to Select Exact Incident Pin</span>
          </h3>

          <SafetyMap
            center={[lat, lng]}
            zoom={13}
            selectedLocation={{ lat, lng }}
            onLocationSelect={handleMapPinClick}
            height="420px"
          />
        </div>

      </div>

      {/* RECENT USER INCIDENT REPORTS LIST */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white">Recent Submitted Incident Reports</h3>
        <div className="space-y-2">
          {myIncidents.length > 0 ? (
            myIncidents.slice(0, 5).map((report) => (
              <div key={report.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{report.incident_type}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      report.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      report.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{report.description || 'No description'}</p>
                </div>

                <div className="text-right text-[11px] text-slate-500 font-mono">
                  <div>Severity: {report.severity}</div>
                  <div>{new Date(report.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 italic">No submitted reports found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
