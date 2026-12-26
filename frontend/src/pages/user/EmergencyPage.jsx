import React, { useState, useEffect } from 'react';
import { emergencyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PhoneCall, Plus, Trash2, Edit2, ShieldAlert, CheckCircle2, AlertTriangle, UserCheck, Share2 } from 'lucide-react';

export default function EmergencyPage() {
  const { currentLocation } = useAuth();

  const [contacts, setContacts] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [sosDispatched, setSosDispatched] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [priority, setPriority] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchContacts = async () => {
    try {
      const res = await emergencyAPI.getContacts();
      setContacts(res.data || []);
    } catch (err) {
      console.error('Failed to fetch emergency contacts:', err);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Countdown timer effect
  useEffect(() => {
    let timer = null;
    if (countdown !== null && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      triggerSOSDispatch();
      setCountdown(null);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const startSOSCountdown = () => {
    setCountdown(5);
    setSosDispatched(null);
  };

  const cancelSOS = () => {
    setCountdown(null);
  };

  const triggerSOSDispatch = async () => {
    try {
      const res = await emergencyAPI.triggerSOS(currentLocation.lat, currentLocation.lng, currentLocation.name);
      setSosDispatched(res.data);
    } catch (err) {
      alert('Failed to dispatch SOS signal.');
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    try {
      await emergencyAPI.createContact({
        contact_name: name,
        phone: phone,
        relationship: relationship,
        priority: parseInt(priority)
      });
      setName('');
      setPhone('');
      setShowAddForm(false);
      fetchContacts();
    } catch (err) {
      alert('Error creating contact.');
    }
  };

  const handleDeleteContact = async (id) => {
    if (window.confirm('Delete this emergency contact?')) {
      try {
        await emergencyAPI.deleteContact(id);
        fetchContacts();
      } catch (err) {
        alert('Error deleting contact.');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <PhoneCall className="w-6 h-6 text-rose-500" />
          <span>Emergency Assistance & Contacts</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Trigger emergency signals and manage priority contact alerts
        </p>
      </div>

      {/* EMERGENCY SOS TRIGGER CARD */}
      <div className="glass-panel p-8 rounded-3xl border border-rose-500/40 bg-gradient-to-b from-rose-950/30 to-slate-900 text-center space-y-6 relative overflow-hidden">
        <div className="max-w-md mx-auto space-y-3">
          <h2 className="text-xl font-extrabold text-white">Emergency SOS Signal</h2>
          <p className="text-xs text-slate-300">
            Pressing the button below initiates a 5-second countdown. Upon completion, your live location payload is dispatched to emergency services and configured contacts.
          </p>

          {countdown === null && !sosDispatched && (
            <button
              onClick={startSOSCountdown}
              className="w-40 h-40 rounded-full bg-gradient-to-tr from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-extrabold text-xl shadow-2xl shadow-rose-600/50 flex flex-col items-center justify-center gap-1 mx-auto transition-transform hover:scale-105 active:scale-95"
            >
              <PhoneCall className="w-8 h-8 animate-bounce" />
              <span>SOS</span>
            </button>
          )}

          {countdown !== null && (
            <div className="space-y-4">
              <div className="text-5xl font-extrabold text-rose-400 animate-pulse">{countdown}</div>
              <p className="text-xs text-rose-300 font-bold">DISPATCHING EMERGENCY SIGNAL IN {countdown} SECONDS...</p>
              <button
                onClick={cancelSOS}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700"
              >
                CANCEL SOS
              </button>
            </div>
          )}

          {sosDispatched && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-2 text-left">
              <div className="flex items-center gap-2 font-bold text-rose-400 text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>EMERGENCY DISPATCH LOGGED</span>
              </div>
              <p>Target Coordinates: {sosDispatched.latitude.toFixed(4)}, {sosDispatched.longitude.toFixed(4)}</p>
              <p>Notified Contacts: {sosDispatched.notified_contacts_count}</p>
              <div className="pt-2 border-t border-rose-500/20 text-[11px] text-slate-300">
                Direct Emergency Hotlines: <strong>Police: 911 / 112</strong> | <strong>Ambulance: 911 / 102</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EMERGENCY CONTACTS CRUD SECTION */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-400" />
              <span>Priority Emergency Contacts</span>
            </h3>
            <p className="text-xs text-slate-400">Validated contacts alerted during emergency SOS events</p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
          >
            <Plus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
        </div>

        {/* Add Contact Modal / Form */}
        {showAddForm && (
          <form onSubmit={handleAddContact} className="p-4 rounded-2xl bg-slate-900 border border-slate-700 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <input
              type="text"
              required
              placeholder="Contact Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number (+1...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
            />
            <input
              type="text"
              required
              placeholder="Relationship (e.g. Spouse)"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
            />
            <button type="submit" className="py-2 rounded-xl bg-emerald-600 text-white font-bold">
              Save Contact
            </button>
          </form>
        )}

        {/* Contact List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.length > 0 ? (
            contacts.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{c.contact_name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-indigo-300 font-semibold border border-slate-700">
                      Priority #{c.priority}
                    </span>
                  </div>
                  <p className="text-slate-400">{c.relationship} • {c.phone}</p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${c.phone}`}
                    className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                    title="Call Device Phone"
                  >
                    <PhoneCall className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 italic col-span-2 py-4">No emergency contacts configured yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
