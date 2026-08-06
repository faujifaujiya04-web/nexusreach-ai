import React, { useState, useEffect } from "react";
import { Users, TrendingUp, AlertCircle, RefreshCw, BarChart2, Mail, Download, Trophy } from "lucide-react";
import { leadsAPI } from "../services/api";

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const data = await leadsAPI.list();
      setLeads(data);
    } catch (err) {
      console.error("Failed fetching CRM leads:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (leadId, newStatus) => {
    try {
      await leadsAPI.updateStatus(leadId, newStatus);
      fetchLeads();
      
      // Trigger confetti if status is Won
      if (newStatus === "Won") {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3500);
      }
    } catch (err) {
      console.error("Failed updating lead status:", err);
    }
  };

  const handleExportCSV = () => {
    const headers = "Name,Company,Email,Lead Score,Probability,Status\n";
    const rows = leads.map(l => `"${l.name}","${l.company || 'N/A'}","${l.email || 'N/A'}",${l.lead_score},${l.conversion_probability},${l.status}`).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
    
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `CRM_Leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 6 Pipeline stages
  const columns = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];

  const getScoreBadgeColor = (score) => {
    if (score === "Hot") return "bg-red-950/20 text-red-400 border border-red-500/20";
    if (score === "Warm") return "bg-orange-950/20 text-orange-400 border border-orange-500/20";
    return "bg-blue-950/20 text-blue-400 border border-blue-500/20";
  };

  return (
    <div className="space-y-6 text-left relative min-h-screen pb-16">
      
      {/* CSS Confetti Overlay */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => {
            const left = Math.random() * 100;
            const delay = Math.random() * 2;
            const duration = 2 + Math.random() * 2;
            const colors = ["#a855f7", "#06b6d4", "#f43f5e", "#eab308", "#10b981"];
            const color = colors[i % colors.length];
            return (
              <div 
                key={i}
                className="absolute top-[-10px] w-2 h-4 rounded-sm animate-fall"
                style={{
                  left: `${left}%`,
                  backgroundColor: color,
                  animationDelay: `${delay}s`,
                  animationDuration: `${duration}s`,
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              />
            );
          })}
          {/* Winner alert */}
          <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 bg-purple-950/80 border border-purple-500/40 px-8 py-4 rounded-3xl shadow-2xl flex flex-col items-center space-y-2.5 backdrop-blur-md animate-bounce">
            <Trophy className="text-yellow-400 animate-pulse" size={32} />
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Lead Won!</h3>
            <p className="text-[10px] text-gray-400 font-light leading-none">Deal successfully qualified and closed.</p>
          </div>
        </div>
      )}

      {/* Header and statistics */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-xs text-gray-400 font-light">
            CRM Leads automatically parsed and scored from customer conversation threads.
          </p>
        </div>
        <div className="flex space-x-3 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer grow sm:grow-0"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={fetchLeads}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition active:scale-95 cursor-pointer"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Pipeline Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-6 h-[calc(100vh-220px)] overflow-y-auto">
        {columns.map(col => {
          const colLeads = leads.filter(l => l.status === col);
          return (
            <div key={col} className="glass-card rounded-2xl flex flex-col h-[400px] border border-white/5 bg-black/20 shrink-0 min-w-[200px]">
              
              {/* Column Header */}
              <div className="px-4 py-3 bg-white/2 border-b border-white/5 flex justify-between items-center shrink-0">
                <span className="text-xs font-extrabold text-white uppercase tracking-wider">{col}</span>
                <span className="h-5 w-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-gray-400 font-bold">
                  {colLeads.length}
                </span>
              </div>
              
              {/* Column Cards timeline */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-black/10 scrollbar-thin scrollbar-thumb-purple-950">
                {colLeads.length === 0 ? (
                  <div className="text-center text-[10px] text-gray-600 italic py-10">
                    Empty Stage
                  </div>
                ) : (
                  colLeads.map(lead => (
                    <div key={lead.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3 hover:border-purple-500/20 transition text-left">
                      
                      {/* Name / Score */}
                      <div className="flex justify-between items-start gap-2">
                        <div className="truncate">
                          <h4 className="text-xs font-bold text-white leading-tight truncate">{lead.name}</h4>
                          <p className="text-[9px] text-gray-500 mt-0.5 truncate max-w-[110px] font-light leading-none">
                            {lead.company || "Independent"}
                          </p>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider shrink-0 ${getScoreBadgeColor(lead.lead_score)}`}>
                          {lead.lead_score}
                        </span>
                      </div>

                      {/* Probability metric */}
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-gray-500">Conv. Chance</span>
                        <span className="text-cyan-400 font-bold">{(lead.conversion_probability * 100).toFixed(0)}%</span>
                      </div>

                      {/* Status select switch */}
                      <div className="border-t border-white/5 pt-2 flex justify-between items-center text-[10px]">
                        <span className="text-gray-500">Pipeline Stage:</span>
                        <select
                          value={lead.status}
                          onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                          className="bg-darkBg border border-white/10 rounded-lg px-2 py-1 text-[9px] text-gray-300 focus:outline-none focus:border-purple-500 cursor-pointer max-w-[90px]"
                        >
                          {columns.map(colName => (
                            <option key={colName} value={colName}>{colName}</option>
                          ))}
                        </select>
                      </div>

                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
