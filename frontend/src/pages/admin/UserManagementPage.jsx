import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Users, UserCheck, Shield } from 'lucide-react';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    if (window.confirm(`Change user role to ${newRole}?`)) {
      try {
        await adminAPI.changeRole(userId, newRole);
        fetchUsers();
      } catch (err) {
        alert('Failed to update user role.');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-purple-400" />
          <span>User Accounts & RBAC Administration</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage platform users and role assignments</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{u.name}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {u.role}
                  </span>
                </div>
                <p className="text-slate-400">{u.email}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-500 font-mono">
                  Joined: {new Date(u.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleRoleChange(u.id, u.role)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-semibold"
                >
                  Toggle Role
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
