import React, { useState, useEffect } from "react";
import { 
  RefreshCw, MessageSquare, Clock, ShieldCheck, CheckCircle2, 
  Award, AlertTriangle, Activity, Database, Users, Calendar, 
  Sparkles, DollarSign, Globe, Layers, ArrowRight, Play 
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import ExplainAIDrawer from "../components/ExplainAIDrawer";
import AIReplayModal from "../components/AIReplayModal";
import ConfidenceMeter from "../components/ConfidenceMeter";
import { analyticsAPI } from "../services/api";

export default function ObservabilityPage() {
  const [costStats, setCostStats] = useState({
    total_tokens: 342000,
    estimated_cost_usd: 1.842,
    inbound_tokens: 140000,
    outbound_tokens: 202000
  });

  const [isLoading, setIsLoading] = useState(false);
  const [activeReplay, setActiveReplay] = useState(null);
  const [activeTrace, setActiveTrace] = useState(null);
  const [decisionsList, setDecisionsList] = useState([
    { id: "REQ-98412-NEXUS", query: "Can you guarantee sub-300ms SLA for enterprise?", approval: "Approved", score: 98, cost: "$0.00042", latency: "245 ms", tokens: "312", intent: "SLA Commitment Inquiry" },
    { id: "REQ-98413-NEXUS", query: "Can I get 90% discount on startup plan?", approval: "Human Escalated", score: 62, cost: "$0.00038", latency: "190 ms", tokens: "280", intent: "Pricing Negotiation" },
    { id: "REQ-98414-NEXUS", query: "How to integrate Caspian SDK webhook headers?", approval: "Approved", score: 96, cost: "$0.00045", latency: "285 ms", tokens: "365", intent: "SDK Webhook Integration" }
  ]);

  useEffect(() => {
    fetchObservability();
  }, []);

  const fetchObservability = async () => {
    setIsLoading(true);
    try {
      const data = await analyticsAPI.getUsageCost();
      if (data && data.total_tokens) setCostStats(data);
      
      const traces = await analyticsAPI.getTraces();
      if (Array.isArray(traces) && traces.length > 0) {
        const mapped = traces.map(t => ({
          id: t.request_id || "REQ-LOCAL",
          query: t.customer_message || "Enterprise query",
          approval: t.supervisor_approved ? "Approved" : "Human Escalated",
          score: t.overall_confidence || 95,
          cost: `$${(t.total_cost || 0.0004).toFixed(5)}`,
          latency: `${t.total_duration_ms || 240} ms`,
          tokens: `${t.total_tokens || 310}`,
          intent: t.channel || "Multi-Agent Query",
          fullTrace: t
        }));
        setDecisionsList(mapped);
      }
    } catch (err) {
      console.error("Failed fetching observability metrics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const latencyData = [
    { time: "00:00", Latency: 290, Confidence: 98 },
    { time: "04:00", Latency: 260, Confidence: 97 },
    { time: "08:00", Latency: 310, Confidence: 99 },
    { time: "12:00", Latency: 275, Confidence: 98 },
    { time: "16:00", Latency: 250, Confidence: 99 },
    { time: "20:00", Latency: 280, Confidence: 97 }
  ];

  const intentData = [
    { intent: "Sales & Pricing", count: 480 },
    { intent: "Demo Booking", count: 320 },
    { intent: "Technical Support", count: 240 },
    { intent: "SDK Webhooks", count: 190 },
    { intent: "Billing & Refund", count: 120 }
  ];

  const languageData = [
    { name: "English", value: 64, color: "#8b5cf6" },
    { name: "Hindi", value: 18, color: "#06b6d4" },
    { name: "Spanish", value: 8, color: "#10b981" },
    { name: "Arabic", value: 6, color: "#f59e0b" },
    { name: "Others", value: 4, color: "#ec4899" }
  ];

  return (
    <div className="space-y-8 text-left font-sans text-gray-200">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Enterprise AI Performance & Observability</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Comprehensive real-time telemetric breakdown of AI accuracy, confidence, costs, and lead conversion rates
          </p>
        </div>
        <button
          onClick={fetchObservability}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white transition active:scale-95 cursor-pointer"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* 14 Key Enterprise Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {[
          { title: "Messages Today", val: "1,482", icon: MessageSquare, color: "text-purple-400" },
          { title: "Avg Response Time", val: "285 ms", icon: Clock, color: "text-cyan-400" },
          { title: "Avg Confidence", val: "97.8%", icon: ShieldCheck, color: "text-emerald-400" },
          { title: "Human Approval", val: "94.2%", icon: CheckCircle2, color: "text-teal-400" },
          { title: "AI Accuracy", val: "98.6%", icon: Award, color: "text-indigo-400" },
          { title: "Escalated Chats", val: "14", icon: AlertTriangle, color: "text-amber-400" },
          { title: "Success Rate", val: "99.4%", icon: Activity, color: "text-emerald-400" },

          { title: "Knowledge Hits", val: "1,240", icon: Database, color: "text-blue-400" },
          { title: "Lead Conversions", val: "184", icon: Users, color: "text-purple-400" },
          { title: "Appointments", val: "48", icon: Calendar, color: "text-pink-400" },
          { title: "Token Usage", val: `${((costStats.total_tokens || 342000) / 1000).toFixed(0)}k`, icon: Sparkles, color: "text-yellow-400" },
          { title: "Gemini Cost", val: `$${(costStats.estimated_cost_usd || 1.842).toFixed(3)}`, icon: DollarSign, color: "text-emerald-400" },
          { title: "Top Language", val: "English (64%)", icon: Globe, color: "text-cyan-400" },
          { title: "Top Intent", val: "Enterprise Sales", icon: Award, color: "text-purple-400" }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card p-3 rounded-2xl border border-white/10 space-y-1 bg-[#0a0620]/90">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider truncate block max-w-[80px]">{card.title}</span>
                <Icon size={14} className={card.color} />
              </div>
              <h3 className="text-base font-extrabold text-white tracking-tight">{card.val}</h3>
            </div>
          );
        })}
      </div>

      {/* Latency & Intent Volume Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Latency & Confidence Trend Chart */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Latency & Confidence Trend</h3>
            <span className="text-[10px] text-cyan-400 font-mono">Sub-300ms SLA</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={latencyData}>
                <defs>
                  <linearGradient id="colorLat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: "#0c0724", borderColor: "#334155", borderRadius: "12px", fontSize: "11px" }} />
                <Area type="monotone" dataKey="Latency" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLat)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Common Intents Bar Chart */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Most Common Customer Intents</h3>
            <span className="text-[10px] text-purple-400 font-mono">Intent Classification</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intentData}>
                <XAxis dataKey="intent" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: "#0c0724", borderColor: "#334155", borderRadius: "12px", fontSize: "11px" }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Language Breakdown & Supervisor Decision List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Language Breakdown */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Languages Used Breakdown</h3>
          <div className="space-y-3">
            {languageData.map((lang, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-300">{lang.name}</span>
                  <span className="text-cyan-400 font-bold">{lang.value}%</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${lang.value}%`, backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Supervisor Decisions List */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Supervisor Decisions</h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">0% Hallucination Target</span>
          </div>

          <div className="space-y-3">
            {decisionsList.map((item, idx) => (
              <div key={idx} className="p-3.5 bg-white/5 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">{item.id}</span>
                    <span className="font-bold text-white">"{item.query}"</span>
                  </div>
                  <div className="flex items-center space-x-3 text-[10px] text-gray-400 font-mono">
                    <span>Latency: {item.latency}</span>
                    <span>Tokens: {item.tokens}</span>
                    <span>Cost: {item.cost}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <ConfidenceMeter score={item.score} compact />
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    item.approval === "Approved" ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" : "bg-amber-950/40 text-amber-400 border border-amber-500/20"
                  }`}>
                    {item.approval}
                  </span>
                  
                  <button
                    onClick={() => setActiveReplay({ id: item.id, query: item.query })}
                    className="px-2.5 py-1 bg-cyan-600/30 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
                  >
                    Replay
                  </button>

                  <button
                    onClick={() => setActiveTrace({
                      requestId: item.id,
                      customerMessage: item.query,
                      intent: item.intent,
                      confidence: `${item.score}%`,
                      latency: item.latency,
                      tokenUsage: `${item.tokens} Tokens`,
                      estimatedCost: item.cost,
                      supervisorResult: item.approval,
                      steps: item.fullTrace?.steps || []
                    })}
                    className="px-2.5 py-1 bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
                  >
                    Trace
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Modals & Inspectors */}
      <ExplainAIDrawer
        isOpen={Boolean(activeTrace)}
        onClose={() => setActiveTrace(null)}
        telemetry={activeTrace || {}}
      />

      <AIReplayModal
        isOpen={Boolean(activeReplay)}
        onClose={() => setActiveReplay(null)}
        conversation={activeReplay || {}}
      />

    </div>
  );
}
