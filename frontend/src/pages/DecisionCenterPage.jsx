import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, Cpu, Globe, MessageSquare, ShieldCheck, Database, 
  Sparkles, CheckCircle2, AlertCircle, Clock, Zap, ArrowRight, 
  Play, Pause, RotateCcw, Search, UserCheck, Calendar, DollarSign,
  Activity, Check, Layers, Terminal
} from "lucide-react";
import LiveAIPipeline from "../components/LiveAIPipeline";
import LiveEventTimeline from "../components/LiveEventTimeline";
import MultiChannelMonitor from "../components/MultiChannelMonitor";
import ExplainAIDrawer from "../components/ExplainAIDrawer";
import { analyticsAPI } from "../services/api";

export default function DecisionCenterPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(-1);
  const [sampleQuery, setSampleQuery] = useState("Can you tell me your enterprise pricing and book a demo for tomorrow at 2 PM?");
  const [selectedChannel, setSelectedChannel] = useState("Telegram Bot");
  const [inspectExecution, setInspectExecution] = useState(null);
  
  const [historyRuns, setHistoryRuns] = useState([
    { id: "REQ-98412-NEXUS", time: "Just now", query: "How do I setup Caspian SDK webhooks?", channel: "Telegram Bot", confidence: "99%", status: "Completed", intent: "SDK Webhooks Inquiry", latency: "180 ms", tokens: "210 Tokens" },
    { id: "REQ-98413-NEXUS", time: "2 mins ago", query: "What is your refund policy?", channel: "Email SMTP", confidence: "97%", status: "Completed", intent: "Refund & Billing Policy", latency: "240 ms", tokens: "315 Tokens" },
    { id: "REQ-98414-NEXUS", time: "5 mins ago", query: "Can I speak to human support right now?", channel: "WhatsApp Business", confidence: "68%", status: "Escalated to Human", intent: "Human Escalate Direct", latency: "140 ms", tokens: "190 Tokens" }
  ]);

  useEffect(() => {
    loadTraces();
  }, []);

  const loadTraces = async () => {
    try {
      const traces = await analyticsAPI.getTraces();
      if (Array.isArray(traces) && traces.length > 0) {
        const formatted = traces.map(t => ({
          id: t.request_id || "REQ-LOCAL",
          time: new Date(t.created_at || Date.now()).toLocaleTimeString(),
          query: t.customer_message || "Sample Query",
          channel: t.channel || "Telegram Bot",
          confidence: `${t.overall_confidence || 98}%`,
          status: t.supervisor_approved ? "Completed" : "Escalated",
          intent: "Enterprise Query",
          latency: `${t.total_duration_ms || 240} ms`,
          tokens: `${t.total_tokens || 310} Tokens`,
          rawTrace: t
        }));
        setHistoryRuns(formatted);
      }
    } catch (err) {
      console.error("Failed loading traces for Decision Center:", err);
    }
  };

  const handleStartPipeline = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setCurrentStageIndex(0);

    let idx = 0;
    const interval = setInterval(() => {
      idx += 1;
      if (idx <= 14) {
        setCurrentStageIndex(idx);
      } else {
        clearInterval(interval);
      }
    }, 200);

    try {
      const trace = await analyticsAPI.simulateTrace(sampleQuery, selectedChannel);
      setTimeout(() => {
        setIsRunning(false);
        setHistoryRuns((prev) => [
          {
            id: trace.request_id || `REQ-${Date.now()}`,
            time: "Just now",
            query: sampleQuery,
            channel: selectedChannel,
            confidence: `${trace.overall_confidence || 98}%`,
            status: "Completed",
            intent: "Pricing Inquiry & Demo Booking",
            latency: `${trace.total_duration_ms || 285} ms`,
            tokens: `${trace.total_tokens || 348} Tokens`,
            rawTrace: trace
          },
          ...prev.slice(0, 5)
        ]);
      }, 3000);
    } catch (err) {
      console.error("Trace execution failed:", err);
      setTimeout(() => {
        setIsRunning(false);
      }, 3000);
    }
  };

  const handleResetPipeline = () => {
    setIsRunning(false);
    setCurrentStageIndex(-1);
  };

  const handleInspectClick = (run) => {
    setInspectExecution({
      requestId: run.id,
      customerMessage: run.query,
      channel: run.channel,
      intent: run.intent || "Enterprise Inquiry",
      confidence: run.confidence,
      latency: run.latency,
      tokenUsage: run.tokens,
      estimatedCost: "$0.00042",
      supervisorResult: run.status === "Completed" ? "Approved" : "Escalated",
      steps: run.rawTrace?.steps || []
    });
  };

  return (
    <div className="space-y-8 p-2 font-sans text-left text-gray-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Cpu size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Live AI Decision Center</h1>
              <p className="text-xs text-gray-400 mt-1 font-light">
                Real-time visual telemetry of the 15-stage Gemini multi-agent decision pipeline & Caspian SDK message routing
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleStartPipeline}
            disabled={isRunning}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg shadow-purple-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Play size={14} fill="white" />
            <span>{isRunning ? "Executing Pipeline..." : "Run Test Decision"}</span>
          </button>
          <button
            onClick={handleResetPipeline}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Test Query Input */}
      <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-3 bg-[#0a0620]/90">
        <div className="flex justify-between items-center text-xs font-bold text-gray-300">
          <span>Inbound Test Payload</span>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] text-gray-400 uppercase font-medium">Channel Relay:</span>
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="bg-[#120b33] border border-white/10 text-xs text-cyan-400 rounded-lg px-2.5 py-1 focus:outline-none"
            >
              <option value="Telegram Bot">Telegram Bot Gateway</option>
              <option value="Email SMTP">SMTP Mail Server</option>
              <option value="WhatsApp Business">WhatsApp Business API</option>
              <option value="Slack Relays">Slack Team Relay</option>
              <option value="Instagram DM">Instagram DM Messenger</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={sampleQuery}
            onChange={(e) => setSampleQuery(e.target.value)}
            placeholder="Type a test customer message..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
          <button
            onClick={handleStartPipeline}
            disabled={isRunning}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center space-x-1 disabled:opacity-50 cursor-pointer"
          >
            <Send size={14} />
            <span>Simulate</span>
          </button>
        </div>
      </div>

      {/* Live AI Processing Panel */}
      <div className="glass-card p-6 rounded-2xl border border-purple-500/30 space-y-4 bg-[#0a0620]/90">
        <LiveAIPipeline
          isRunning={isRunning}
          activeIndex={currentStageIndex}
          onStart={handleStartPipeline}
          onReset={handleResetPipeline}
          queryText={sampleQuery}
        />
      </div>

      {/* Side-by-side Live Timeline & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MultiChannelMonitor />
        </div>
        <div>
          <LiveEventTimeline />
        </div>
      </div>

      {/* Test Execution History */}
      <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Recent Pipeline Executions</h3>
          <span className="text-[10px] text-gray-400 font-mono">Real-Time Traces</span>
        </div>

        <div className="space-y-2">
          {historyRuns.map((run, idx) => (
            <div key={run.id || idx} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-white">"{run.query}"</span>
                  <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-500/20">
                    {run.channel}
                  </span>
                </div>
                <span className="text-[10px] text-gray-400">{run.time}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs font-extrabold text-emerald-400">{run.confidence}</span>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
                  {run.status}
                </span>
                <button
                  onClick={() => handleInspectClick(run)}
                  className="px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-[10px] font-bold transition cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side Drawer Trace Inspector */}
      <ExplainAIDrawer
        isOpen={Boolean(inspectExecution)}
        onClose={() => setInspectExecution(null)}
        telemetry={inspectExecution || {}}
      />

    </div>
  );
}
