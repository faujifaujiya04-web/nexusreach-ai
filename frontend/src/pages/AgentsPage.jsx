import React, { useState } from "react";
import { Cpu, CheckCircle, Clock, Award, ShieldAlert, Layers, Play, Pause, RotateCcw, Search, Activity, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const INITIAL_AGENTS = [
  { id: "support", name: "Customer Support Agent", role: "FAQ & Support Resolution Specialist", desc: "Queries vectors database to resolve FAQ tickets.", status: "Active", health: "Healthy (100%)", memory: "128 MB", lastTask: "Resolved Telegram Inquiry #MSG-9920", time: "180 ms", successRate: "99.4%", queueLength: "0 pending", currentActivity: "Listening on Caspian Telegram Webhook" },
  { id: "sales", name: "Sales Agent", role: "Lead Qualification & Sales Closer", desc: "Qualifies prospects, computes lead score, invites users to book calls.", status: "Active", health: "Healthy (99%)", memory: "156 MB", lastTask: "Qualified Steve Jobs (LTV Score: 85)", time: "240 ms", successRate: "98.8%", queueLength: "1 pending", currentActivity: "Evaluating LTV Tier & Demo Booking Slot" },
  { id: "appt", name: "Appointment Agent", role: "Calendar Scheduling & Slot Reservation", desc: "Parses query calendars and schedules upcoming meeting sessions.", status: "Active", health: "Healthy (100%)", memory: "94 MB", lastTask: "Reserved 2 PM Slot for Solution Walk-Through", time: "150 ms", successRate: "99.1%", queueLength: "0 pending", currentActivity: "Synchronized with Google Calendar API" },
  { id: "lead", name: "Lead Score Agent", role: "Vector Classification & Intent Scoring", desc: "Classifies lead conversion probability vectors.", status: "Active", health: "Healthy (100%)", memory: "112 MB", lastTask: "Scored Prospect #8841 (Hot Lead)", time: "120 ms", successRate: "99.6%", queueLength: "0 pending", currentActivity: "Updating CRM Conversion Coefficients" },
  { id: "analytics", name: "Analytics Agent", role: "Executive Metrics & Daily Summary Generator", desc: "Compiles dashboard metrics trends and writes daily summaries.", status: "Active", health: "Healthy (98%)", memory: "180 MB", lastTask: "Generated Executive Daily Briefing", time: "310 ms", successRate: "97.9%", queueLength: "0 pending", currentActivity: "Logging Gemini API Token Consumption" },
  { id: "kb", name: "Knowledge Agent", role: "Vector Embedding & PDF Chunking Engine", desc: "Chunks and indexes PDF policies into the database.", status: "Active", health: "Healthy (100%)", memory: "210 MB", lastTask: "Indexed Enterprise_Pricing_SLA_2026.pdf", time: "90 ms", successRate: "99.8%", queueLength: "0 pending", currentActivity: "HNSW Vector Indexing Ready" },
  { id: "hr", name: "HR Assistant Agent", role: "Internal Employee Policy Specialist", desc: "Addresses employee handbook guidelines and policy questions.", status: "Paused", health: "Idle (Standby)", memory: "45 MB", lastTask: "Answered Benefits FAQ #104", time: "140 ms", successRate: "96.5%", queueLength: "0 pending", currentActivity: "Paused by Administrator" },
  { id: "marketing", name: "Marketing Agent", role: "Promotional Campaign Copy Generator", desc: "Recommends promotional campaign timelines and copy.", status: "Disabled", health: "Offline", memory: "0 MB", lastTask: "Drafted Summer Promo Copy", time: "—", successRate: "94.2%", queueLength: "0 pending", currentActivity: "Disabled" }
];

export default function AgentsPage() {
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [inspectAgent, setInspectAgent] = useState(null);

  const handleUpdateStatus = (id, newStatus) => {
    setAgents(prev => prev.map(a => {
      if (a.id === id) {
        let h = "Healthy (100%)";
        let act = "Processing Tasks";
        if (newStatus === "Paused") {
          h = "Idle (Standby)";
          act = "Paused by Administrator";
        } else if (newStatus === "Disabled") {
          h = "Offline";
          act = "Disabled";
        } else if (newStatus === "Active") {
          h = "Healthy (100%)";
          act = "Active & Ready";
        }
        return { ...a, status: newStatus, health: h, currentActivity: act };
      }
      return a;
    }));
  };

  const handleRestartAgent = (id) => {
    setAgents(prev => prev.map(a => {
      if (a.id === id) {
        return { ...a, status: "Active", health: "Healthy (100%)", currentActivity: "Restarted & Synchronized" };
      }
      return a;
    }));
  };

  return (
    <div className="space-y-6 text-left p-2 font-sans">
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">AI Multi-Agent Fleet</h1>
        <p className="text-xs text-gray-400 mt-1 font-light">
          Manage, inspect, and configure specialized Gemini LLM sub-agents deployed inside the NexusReach multi-agent network
        </p>
      </div>

      {/* Grid of Agent Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {agents.map(agent => {
          const isActive = agent.status === "Active";
          const isPaused = agent.status === "Paused";

          return (
            <div 
              key={agent.id} 
              className={`glass-card p-5 rounded-2xl border transition-all duration-200 relative flex flex-col justify-between h-[360px] bg-[#0a0620]/90 ${
                isActive 
                  ? "border-purple-500/30 shadow-lg shadow-purple-500/5" 
                  : isPaused
                  ? "border-amber-500/30"
                  : "border-white/5 opacity-60"
              }`}
            >
              {/* Header */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="h-9 w-9 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                    <Cpu size={18} />
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                    isActive ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" :
                    isPaused ? "bg-amber-950/40 text-amber-400 border border-amber-500/20" :
                    "bg-red-950/40 text-red-400 border border-red-500/20"
                  }`}>
                    {agent.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">{agent.name}</h4>
                  <p className="text-[9px] text-cyan-400 font-mono mt-0.5">{agent.role}</p>
                  <p className="text-[10px] text-gray-400 mt-1 leading-normal font-light line-clamp-2">{agent.desc}</p>
                </div>
              </div>

              {/* Status & Activity Banner */}
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-[10px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Activity:</span>
                  <span className="text-gray-200 font-medium truncate max-w-[130px]">{agent.currentActivity}</span>
                </div>
                <div className="flex justify-between border-t border-white/5 pt-1">
                  <span className="text-gray-500">Last Task:</span>
                  <span className="text-purple-300 font-mono truncate max-w-[130px]">{agent.lastTask}</span>
                </div>
              </div>

              {/* Performance Indicators Grid */}
              <div className="grid grid-cols-3 gap-1 text-center text-[9px] font-mono border-t border-white/5 pt-2">
                <div>
                  <span className="text-gray-500 block uppercase font-sans">Memory</span>
                  <span className="text-white font-bold">{agent.memory}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase font-sans">Latency</span>
                  <span className="text-cyan-400 font-bold">{agent.time}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase font-sans">Success</span>
                  <span className="text-emerald-400 font-bold">{agent.successRate}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-white/5 pt-3 flex items-center justify-between gap-1">
                {isActive ? (
                  <button
                    onClick={() => handleUpdateStatus(agent.id, "Paused")}
                    className="flex-1 py-1.5 bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 rounded-lg text-[10px] font-bold transition flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Pause size={12} />
                    <span>Pause</span>
                  </button>
                ) : isPaused ? (
                  <button
                    onClick={() => handleUpdateStatus(agent.id, "Active")}
                    className="flex-1 py-1.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-lg text-[10px] font-bold transition flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Play size={12} />
                    <span>Resume</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpdateStatus(agent.id, "Active")}
                    className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold transition flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Play size={12} />
                    <span>Start</span>
                  </button>
                )}

                <button
                  onClick={() => handleRestartAgent(agent.id)}
                  className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-lg text-[10px] font-bold transition cursor-pointer"
                  title="Restart Agent"
                >
                  <RotateCcw size={12} />
                </button>

                <button
                  onClick={() => setInspectAgent(agent)}
                  className="px-2 py-1.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Agent Telemetry Inspector Modal */}
      <AnimatePresence>
        {inspectAgent && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card max-w-xl w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-5 relative text-gray-200"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Cpu size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">{inspectAgent.name}</h3>
                    <p className="text-[10px] text-cyan-400 font-mono">{inspectAgent.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => setInspectAgent(null)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Status & Health grid */}
              <div className="grid grid-cols-4 gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 text-xs text-center">
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Status</span>
                  <span className="text-emerald-400 font-bold">{inspectAgent.status}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Health</span>
                  <span className="text-cyan-400 font-bold">{inspectAgent.health}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Queue</span>
                  <span className="text-purple-300 font-mono">{inspectAgent.queueLength}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Success</span>
                  <span className="text-emerald-400 font-bold">{inspectAgent.successRate}</span>
                </div>
              </div>

              {/* Memory & Task info */}
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] text-purple-400 font-bold uppercase block">Current Activity</span>
                  <p className="text-white font-medium">{inspectAgent.currentActivity}</p>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] text-cyan-400 font-bold uppercase block">Last Task Executed</span>
                  <p className="text-cyan-200 font-mono">{inspectAgent.lastTask}</p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setInspectAgent(null)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Agent Inspector
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
