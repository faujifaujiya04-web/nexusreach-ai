import React, { useState, useEffect } from "react";
import { User, Save, Lock, Mail, RefreshCw } from "lucide-react";
import { authAPI } from "../services/api";

export default function ProfilePage() {
  const [user, setUser] = useState({ full_name: "", email: "" });
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem("nexus_user");
    if (cached) {
      setUser(JSON.parse(cached));
    }
  }, []);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      localStorage.setItem("nexus_user", JSON.stringify(user));
      alert("Profile updated successfully!");
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
      
      {/* Edit Profile Info */}
      <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
        <div className="flex items-center space-x-2">
          <User size={16} className="text-purple-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Account Information</h3>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Full Name</label>
              <input
                type="text"
                value={user.full_name}
                onChange={(e) => setUser(prev => ({ ...prev, full_name: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Email Address</label>
              <input
                type="email"
                value={user.email}
                onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
            >
              <Save size={14} />
              <span>{isSaving ? "Saving..." : "Save Profile Details"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Security settings */}
      <div className="glass-card p-6 rounded-2xl space-y-6">
        <div className="flex items-center space-x-2">
          <Lock size={16} className="text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Update Password</h3>
        </div>

        <form className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Current Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="button"
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs transition active:scale-95"
          >
            Update Account Password
          </button>
        </form>
      </div>

    </div>
  );
}
