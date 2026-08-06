import React, { useState, useEffect } from "react";
import { Play, Square, Activity, Send, Layers, Sparkles, Server, Terminal, RefreshCw, XCircle, AlertCircle, RotateCcw, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { demoAPI, notificationsAPI } from "../services/api";

export default function MissionControlPage() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [logs, setLogs] = useState([
    { id: 1, time: "18:42:01", type: "system", msg: "Caspian event listener pool initialized." },
    { id: 2, time: "18:42:02", type: "system", msg: "FastAPI server listening on port 8000." },
    { id: 3, time: "18:42:05", type: "RAG", msg: "Vector database loaded. 2 manuals active." }
  ]);

  const [queueCount, setQueueCount] = useState(2);
  const [inspectJob, setInspectJob] = useState(null);

  const [backgroundJobs, setBackgroundJobs] = useState([
    { id: "JOB-901", name: "Vector Index Refresh", worker: "Worker-01", status: "Running", progress: 68, payload: "Indexing 15 new PDF knowledge pages into pgvector", latency: "140ms", retryCount: 0 },
    { id: "JOB-902", name: "Caspian Webhook Sync", worker: "Worker-02", status: "Completed", progress: 100, payload: "Pushed 42 message callbacks to Telegram API gateway", latency: "45ms", retryCount: 0 },
    { id: "JOB-903", name: "Lead Score Batch Recompute", worker: "Worker-03", status: "Failed", progress: 42, payload: "Re-computing intent coefficients for 180 cold leads", latency: "890ms", retryCount: 2 },
    { id: "JOB-904", name: "Weekly Analytics Summary", worker: "Worker-04", status: "Pending", progress: 0, payload: "Summarizing executive performance KPI metrics", latency: "0ms", retryCount: 0 }
  ]);

  const workers = [
    { id: "Worker-01", status: "Active (Busy)", load: "78%", task: "Vector Index Refresh" },
    { id: "Worker-02", status: "Active (Idle)", load: "12%", task: "Listening on Webhooks" },
    { id: "Worker-03", status: "Active (Retrying)", load: "94%", task: "Lead Recompute Retry" },
    { id: "Worker-04", status: "Active (Idle)", load: "5%", task: "Standby" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setQueueCount(prev => {
        const delta = Math.random() > 0.6 ? 1 : Math.random() > 0.8 ? -1 : 0;
        return Math.max(0, Math.min(8, prev + delta));
      });

      const actions = [
        "Inbound Telegram message received from customer.",
        "Intent routing triggered for customer steve_jobs.",
        "RAG search matched 'SaaS pricing manual' (confidence 96%).",
        "AI response supervisor tone check approved.",
        "Outbound Caspian dispatch delivered successfully.",
        "Sales lead parsed (Alice qualified as HOT lead)."
      ];

      if (Math.random() > 0.7) {
        const time = new Date().toLocaleTimeString([], { hour12: false });
        const newLog = {
          id: Date.now(),
          time,
          type: Math.random() > 0.5 ? "AI Agent" : "Caspian",
          msg: actions[Math.floor(Math.random() * actions.length)]
        };
        setLogs(prev => [newLog, ...prev.slice(0, 15)]);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleSim = async () => {
    try {
      const next = !isSimulating;
      await demoAPI.toggleSimulation(next);
      setIsSimulating(next);
      
      const time = new Date().toLocaleTimeString([], { hour12: false });
      setLogs(prev => [
        { id: Date.now(), time, type: "system", msg: next ? "Simulator: Deployed." : "Simulator: Deactivated." },
        ...prev
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRetryJob = (id) => {
    setBackgroundJobs(prev => prev.map(j => j.id === id ? { ...j, status: "Running", progress: 20, retryCount: j.retryCount + 1 } : j));
    setLogs(prev => [{ id: Date.now(), time: new Date().toLocaleTimeString([], { hour12: false }), type: "system", msg: `Manually triggered retry for ${id}` }, ...prev]);
  };

  const handleCancelJob = (id) => {
    setBackgroundJobs(prev => prev.map(j => j.id === id ? { ...j, status: "Cancelled", progress: 0 } : j));
    setLogs(prev => [{ id: Date.now(), time: new Date().toLocaleTimeString([], { hour12: false }), type: "system", msg: `Job ${id} cancelled by administrator` }, ...prev]);
  };

  const getLogColor = (type) => {
    if (type === "system") return "text-cyan-400";
    if (type === "RAG") return "text-amber-400";
    return "text-purple-400";
  };

  return (
    <div className="space-y-8 text-left font-sans text-gray-200">
      
      {/* Top 3 KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { title: "Processing Queue", val: `${queueCount} Tasks`, desc: "In-memory queue", color: "text-purple-400" },
          { title: "Active Workers", val: "4 Online", desc: "100% capacity ready", color: "text-cyan-400" },
          { title: "Background Jobs", val: `${backgroundJobs.length} Managed`, desc: "Automated task pool", color: "text-emerald-400" },
          { title: "Simulator Mode", val: isSimulating ? "RUNNING" : "STOPPED", desc: "Mock telemetry feed", color: isSimulating ? "text-emerald-400" : "text-gray-500" }
        ].map((card, idx) => (
          <div key={idx} className="glass-card p-4 rounded-2xl bg-[#0a0620]/90 border border-white/10">
            <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">{card.title}</span>
            <h3 className={`text-xl font-extrabold mt-1 ${card.color}`}>{card.val}</h3>
            <p className="text-[9px] text-gray-500 mt-0.5 font-light">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Jobs & Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Background Jobs Table */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <div>
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Background Jobs & Task Queue</h3>
              <p className="text-[10px] text-gray-400">Real-time worker execution ledger</p>
            </div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold">Celery / Redis Pool</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-500 text-[10px] uppercase">
                  <th className="pb-2 font-semibold">Job ID</th>
                  <th className="pb-2 font-semibold">Job Name</th>
                  <th className="pb-2 font-semibold">Worker</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {backgroundJobs.map(job => (
                  <tr key={job.id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="py-3 font-mono text-cyan-400 font-bold text-[10px]">{job.id}</td>
                    <td className="py-3 font-bold text-white">{job.name}</td>
                    <td className="py-3 text-gray-400 text-[10px] font-mono">{job.worker}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        job.status === "Completed" ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" :
                        job.status === "Running" ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 animate-pulse" :
                        job.status === "Failed" ? "bg-red-950/40 text-red-400 border border-red-500/20" :
                        "bg-white/5 text-gray-400 border border-white/5"
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {job.status === "Failed" && (
                          <button
                            onClick={() => handleRetryJob(job.id)}
                            className="px-2 py-1 bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 rounded text-[9px] font-bold transition cursor-pointer"
                          >
                            Retry
                          </button>
                        )}
                        {job.status === "Running" && (
                          <button
                            onClick={() => handleCancelJob(job.id)}
                            className="px-2 py-1 bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 rounded text-[9px] font-bold transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={() => setInspectJob(job)}
                          className="px-2 py-1 bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded text-[9px] font-bold transition cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Worker Pool Status */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Worker Pool Status</h3>
          
          <div className="space-y-3">
            {workers.map((w, idx) => (
              <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-cyan-400 font-bold">{w.id}</span>
                  <span className="text-[10px] text-emerald-400 font-semibold">{w.status}</span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Task: {w.task}</span>
                  <span className="font-mono">Load: {w.load}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Live Terminal Ledger */}
      <div className="glass-card p-6 rounded-2xl flex flex-col h-[350px] border border-white/10 bg-black/50">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4 shrink-0">
          <div className="flex items-center space-x-2">
            <Terminal size={14} className="text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">System Events & Terminal Ledger</span>
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={handleToggleSim}
              className={`px-3 py-1 rounded-lg text-[10px] font-semibold flex items-center space-x-1 border active:scale-95 transition cursor-pointer ${
                isSimulating 
                  ? "bg-purple-600 border-transparent text-white" 
                  : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
              }`}
            >
              <span>{isSimulating ? "Stop Sim" : "Start Sim"}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5 pr-2">
          {logs.map(log => (
            <div key={log.id} className="flex items-start space-x-2">
              <span className="text-gray-600 shrink-0">{log.time}</span>
              <span className={`font-bold shrink-0 ${getLogColor(log.type)}`}>[{log.type}]</span>
              <span className="text-gray-300 font-light">{log.msg}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Job Detail Inspection Modal */}
      <AnimatePresence>
        {inspectJob && (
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
                    <Terminal size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">{inspectJob.name}</h3>
                    <p className="text-[10px] text-cyan-400 font-mono">ID: {inspectJob.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setInspectJob(null)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 text-xs text-center">
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Status</span>
                  <span className="text-emerald-400 font-bold">{inspectJob.status}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Worker</span>
                  <span className="text-cyan-400 font-mono">{inspectJob.worker}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Retries</span>
                  <span className="text-amber-400 font-bold">{inspectJob.retryCount}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Latency</span>
                  <span className="text-purple-300 font-mono">{inspectJob.latency}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] text-purple-400 font-bold uppercase block">Job Payload & Execution Context</span>
                  <p className="text-gray-200 font-mono text-[11px]">{inspectJob.payload}</p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setInspectJob(null)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Job Inspector
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
