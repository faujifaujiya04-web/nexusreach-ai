import React, { useState } from "react";
import { Search, ListFilter, RefreshCw, FileText, Download, X, Terminal, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuditLogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [selectedLog, setSelectedLog] = useState(null);

  const [logs, setLogs] = useState([
    { id: "REQ-98410-NEXUS", date: "2026-07-28 18:42:01", type: "Access", user: "admin@nexusreach.ai", ip: "127.0.0.1", action: "User authenticated session token via JWT HS256", details: "Bearer auth token generated for admin@nexusreach.ai from 127.0.0.1" },
    { id: "REQ-98411-NEXUS", date: "2026-07-28 18:30:15", type: "Human Takeover", user: "admin@nexusreach.ai", ip: "127.0.0.1", action: "Activated manual agent override for thread jobs_999", details: "Switched conversation mode from Autonomous Gemini Agent to Human Mode" },
    { id: "REQ-98412-NEXUS", date: "2026-07-28 18:15:22", type: "Settings", user: "admin@nexusreach.ai", ip: "127.0.0.1", action: "Updated System Prompt settings inside Prompt Studio", details: "Modified system instruction parameters: Temperature 0.2, Max Tokens 512" },
    { id: "REQ-98413-NEXUS", date: "2026-07-28 17:50:00", type: "Channels", user: "admin@nexusreach.ai", ip: "127.0.0.1", action: "Connected Telegram bot credentials to Caspian SDK listener", details: "Webhook registered to https://api.nexusreach.ai/caspian/telegram/webhook" },
    { id: "REQ-98414-NEXUS", date: "2026-07-28 17:40:11", type: "RAG Vector", user: "admin@nexusreach.ai", ip: "127.0.0.1", action: "Indexed new PDF FAQ document 'NexusPricing.pdf' into database", details: "Generated 15 HNSW vector embeddings (1536 dim) stored in PostgreSQL pgvector" }
  ]);

  const handleExportCSV = () => {
    const headers = "Request ID,Timestamp,Category,Operator,IP Address,Action\n";
    const rows = logs.map(l => `"${l.id}","${l.date}","${l.type}","${l.user}","${l.ip}","${l.action}"`).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
    
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `AuditLogs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const jsonContent = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonContent);
    link.setAttribute("download", `AuditLogs_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = logs.filter(log => {
    const q = searchQuery.toLowerCase();
    const matchSearch = log.id.toLowerCase().includes(q) || log.action.toLowerCase().includes(q) || log.user.toLowerCase().includes(q);
    const matchType = filterType === "All" || log.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6 text-left p-2 font-sans text-gray-200">
      
      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Enterprise Audit Ledger & Event Logs</h1>
        <p className="text-xs text-gray-400 mt-1 font-light">
          Search, filter, and inspect immutable system audit events, admin actions, and Request ID traces
        </p>
      </div>

      {/* Search Filter and Export buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-3 grow w-full sm:w-auto">
          {/* Search */}
          <div className="relative grow sm:max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Request ID, user email, or action description..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
            <Search size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
          </div>

          {/* Filter */}
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-[#0f092b] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-purple-500"
            >
              <option value="All">All Event Categories</option>
              <option value="Access">Access logs</option>
              <option value="Human Takeover">Human Takeover</option>
              <option value="Settings">Settings config</option>
              <option value="Channels">Channels bind</option>
              <option value="RAG Vector">RAG vectors</option>
            </select>
          </div>
        </div>

        {/* CSV & JSON export */}
        <div className="flex space-x-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
          >
            <FileText size={14} />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Audit logs ledger table */}
      <div className="glass-card p-6 rounded-2xl border border-white/10 bg-[#0a0620]/90">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-gray-500 text-[10px] uppercase">
                <th className="pb-3 font-semibold">Request / Event ID</th>
                <th className="pb-3 font-semibold">Timestamp</th>
                <th className="pb-3 font-semibold">Category</th>
                <th className="pb-3 font-semibold">Operator</th>
                <th className="pb-3 font-semibold">Action Description</th>
                <th className="pb-3 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-20 text-gray-600 italic">No matching audit events found.</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="py-3.5 text-cyan-400 font-mono font-bold text-[10px] whitespace-nowrap">{log.id}</td>
                    <td className="py-3.5 text-gray-500 font-mono text-[10px] whitespace-nowrap">{log.date}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded bg-purple-950/40 text-purple-300 border border-purple-500/20 text-[9px] font-bold uppercase tracking-wider">
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3.5 text-gray-400 font-mono text-[10px]">{log.user}</td>
                    <td className="py-3.5 text-gray-200 font-light leading-snug">{log.action}</td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="px-2.5 py-1 rounded bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-[10px] font-bold transition cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Inspection Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card max-w-xl w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-5 relative text-gray-200"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <Terminal size={20} className="text-cyan-400" />
                  <div>
                    <h3 className="text-base font-extrabold text-white">Audit Event Details</h3>
                    <p className="text-[10px] text-cyan-400 font-mono">{selectedLog.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 text-xs text-center font-mono">
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-sans block">Category</span>
                  <span className="text-purple-300 font-bold">{selectedLog.type}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-sans block">IP Address</span>
                  <span className="text-cyan-400 font-bold">{selectedLog.ip}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase font-sans block">Timestamp</span>
                  <span className="text-emerald-400">{selectedLog.date}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Operator</span>
                  <p className="text-white font-mono">{selectedLog.user}</p>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Action Summary</span>
                  <p className="text-cyan-200 font-medium">{selectedLog.action}</p>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Detailed Payload & Context</span>
                  <pre className="text-[10px] text-purple-200 font-mono whitespace-pre-wrap">{selectedLog.details}</pre>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Event Details
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
