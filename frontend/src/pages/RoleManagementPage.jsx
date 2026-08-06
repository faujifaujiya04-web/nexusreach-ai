import React, { useState } from "react";
import { ShieldCheck, UserCheck, Settings, Users, Save } from "lucide-react";

export default function RoleManagementPage() {
  const [members, setMembers] = useState([
    { id: 1, name: "Steve Jobs", email: "steve@nexusreach.ai", role: "Owner" },
    { id: 2, name: "Tim Cook", email: "tim@nexusreach.ai", role: "Admin" },
    { id: 3, name: "Craig Federighi", email: "craig@nexusreach.ai", role: "Support Agent" },
    { id: 4, name: "Phil Schiller", email: "phil@nexusreach.ai", role: "Sales Agent" }
  ]);

  const [permissions, setPermissions] = useState({
    Owner: { chat: true, leads: true, config: true, billing: true },
    Admin: { chat: true, leads: true, config: true, billing: false },
    Manager: { chat: true, leads: true, config: false, billing: false },
    "Support Agent": { chat: true, leads: false, config: false, billing: false },
    "Sales Agent": { chat: false, leads: true, config: false, billing: false },
    Viewer: { chat: false, leads: false, config: false, billing: false }
  });

  const handleRoleChange = (memberId, nextRole) => {
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, role: nextRole } : m));
  };

  const roles = ["Owner", "Admin", "Manager", "Support Agent", "Sales Agent", "Viewer"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
      
      {/* Workspace Members list */}
      <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
        <div className="flex items-center space-x-2">
          <Users size={16} className="text-purple-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Workspace Members</h3>
        </div>

        <div className="space-y-4">
          {members.map(member => (
            <div key={member.id} className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center space-x-3 truncate">
                <div className="h-8 w-8 rounded-full bg-purple-600/10 border border-purple-500/20 text-purple-400 font-bold flex items-center justify-center shrink-0">
                  {member.name[0]}
                </div>
                <div className="truncate">
                  <h4 className="font-bold text-white leading-tight">{member.name}</h4>
                  <p className="text-[10px] text-gray-500 leading-none mt-0.5 truncate">{member.email}</p>
                </div>
              </div>

              {/* Role Dropdown Selector */}
              <div className="shrink-0">
                <select
                  value={member.role}
                  onChange={(e) => handleRoleChange(member.id, e.target.value)}
                  className="bg-darkBg border border-white/10 rounded-xl px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  {roles.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Role permission matrices */}
      <div className="glass-card p-6 rounded-2xl space-y-6">
        <div className="flex items-center space-x-2">
          <ShieldCheck size={16} className="text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Role Permissions Scope</h3>
        </div>

        <div className="space-y-4">
          {roles.map(role => (
            <div key={role} className="space-y-2 border-b border-white/5 pb-3 last:border-0 last:pb-0 text-xs">
              <h4 className="font-bold text-white">{role}</h4>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { key: "chat", label: "Manage Chats" },
                  { key: "leads", label: "Manage CRM" },
                  { key: "config", label: "Edit Config" },
                  { key: "billing", label: "Billing Access" }
                ].map(scope => {
                  const allowed = permissions[role]?.[scope.key];
                  return (
                    <span 
                      key={scope.key} 
                      className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                        allowed 
                          ? "bg-purple-950/20 text-purple-400 border-purple-500/20" 
                          : "bg-white/5 text-gray-600 border-white/5"
                      }`}
                    >
                      {scope.label}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
