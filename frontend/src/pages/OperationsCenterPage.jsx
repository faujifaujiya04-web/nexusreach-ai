import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Layers, Activity, ShieldCheck, CheckCircle2, AlertTriangle, Clock,
  Play, Pause, RotateCcw, Zap, Globe, Users, Calendar, DollarSign, Brain,
  MessageSquare, Settings, FileText, Sparkles, UserCheck, Edit3, Check, X, RefreshCw, Eye, Download
} from "lucide-react";
import LiveAIPipeline from "../components/LiveAIPipeline";
import MultiChannelMonitor from "../components/MultiChannelMonitor";
import LiveEventTimeline from "../components/LiveEventTimeline";
import SmartAlertsBanner from "../components/SmartAlertsBanner";
import ConfidenceMeter from "../components/ConfidenceMeter";
import AIBrainModal from "../components/AIBrainModal";
import KnowledgeSourceViewerModal from "../components/KnowledgeSourceViewerModal";
import AIReplayModal from "../components/AIReplayModal";
import { generateAIDecisionReport } from "../utils/reportGenerator";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

const CHART_DATA = [
  { time: "09:00", messages: 120, confidence: 97, latency: 280 },
  { time: "11:00", messages: 240, confidence: 98, latency: 265 },
  { time: "13:00", messages: 380, confidence: 96, latency: 290 },
  { time: "15:00", messages: 510, confidence: 99, latency: 250 },
  { time: "17:00", messages: 690, confidence: 98, latency: 275 },
  { time: "19:00", messages: 840, confidence: 97, latency: 285 }
];

export default function OperationsCenterPage() {
  // System Mode State: "auto" | "approval" | "manual"
  const [approvalMode, setApprovalMode] = useState("approval");

  // Pipeline simulation state
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [activePipelineStage, setActivePipelineStage] = useState(-1);
  const [activeTestQuery, setActiveTestQuery] = useState("Can you explain your enterprise SLA and pricing structure?");

  // Modals state
  const [showAIBrain, setShowAIBrain] = useState(false);
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [showSourceViewer, setShowSourceViewer] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState(null);

  // Approval Queue State
  const [approvalQueue, setApprovalQueue] = useState([
    {
      id: "APPR-1",
      customer: "Elena Rostova",
      channel: "Telegram Bot",
      icon: "✈️",
      query: "I need to book a 1-on-1 demo with your AI solution architect tomorrow at 3 PM.",
      suggestedReply: "I would be delighted to schedule your enterprise solution demo tomorrow at 3:00 PM EST. I have reserved the calendar slot for your team.",
      confidence: 72,
      documents: ["Pricing_Structure_2026.pdf", "FAQ_KnowledgeBase.md"],
      status: "pending"
    },
    {
      id: "APPR-2",
      customer: "Marcus Sterling",
      channel: "Slack Relays",
      icon: "🚀",
      query: "I am having an issue with webhook signature verification in Caspian SDK.",
      suggestedReply: "For Caspian SDK webhook signature validation, ensure your request header includes X-Caspian-Signature computed using HMAC-SHA256.",
      confidence: 68,
      documents: ["Caspian_SDK_Guide.pdf"],
      status: "pending"
    }
  ]);

  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editedReplyText, setEditedReplyText] = useState("");

  const handleStartPipelineDemo = () => {
    if (isRunningPipeline) return;
    setIsRunningPipeline(true);
    setActivePipelineStage(0);

    let stage = 0;
    const timer = setInterval(() => {
      stage += 1;
      if (stage <= 14) {
        setActivePipelineStage(stage);
      } else {
        clearInterval(timer);
        setIsRunningPipeline(false);
      }
    }, 250);
  };

  const handleResetPipeline = () => {
    setIsRunningPipeline(false);
    setActivePipelineStage(-1);
  };

  const handleApproveReply = (id) => {
    setApprovalQueue(prev => prev.filter(item => item.id !== id));
    alert("Reply approved and dispatched to customer device!");
  };

  const handleRejectReply = (id) => {
    setApprovalQueue(prev => prev.filter(item => item.id !== id));
    alert("AI reply draft rejected.");
  };

  const handleRegenerateReply = (id) => {
    setApprovalQueue(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          suggestedReply: `Regenerated Draft: ${item.suggestedReply} [Verified with 100% Policy Compliance]`,
          confidence: 96
        };
      }
      return item;
    }));
  };

  const handleSaveEdit = (id) => {
    setApprovalQueue(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, suggestedReply: editedReplyText };
      }
      return item;
    }));
    setEditingReplyId(null);
  };

  return (
    <div className="space-y-8 p-2 font-sans text-left text-gray-200">
      
      {/* Top Header & Owner Mode Switcher */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/25 animate-pulse">
              <Cpu size={22} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-extrabold text-white tracking-tight">Enterprise AI Operations Center</h1>
                <span className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center space-x-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>System Health 99.99%</span>
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1 font-light">
                Monitor, explain, control, and govern every AI customer decision in real-time
              </p>
            </div>
          </div>
        </div>

        {/* Human Approval Mode Selector */}
        <div className="bg-white/5 p-2 rounded-2xl border border-white/10 flex items-center space-x-2">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-2">
            Execution Mode:
          </span>
          <button
            onClick={() => setApprovalMode("auto")}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 cursor-pointer ${
              approvalMode === "auto"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
                : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            <Zap size={14} />
            <span>Auto Reply</span>
          </button>
          <button
            onClick={() => setApprovalMode("approval")}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 cursor-pointer ${
              approvalMode === "approval"
                ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30"
                : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            <UserCheck size={14} />
            <span>Approval Required</span>
          </button>
          <button
            onClick={() => setApprovalMode("manual")}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 cursor-pointer ${
              approvalMode === "manual"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            <Edit3 size={14} />
            <span>Manual Reply</span>
          </button>
        </div>
      </div>

      {/* Smart Alerts Feed */}
      <SmartAlertsBanner />

      {/* Telemetry Key Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2 bg-[#0c0724]/90">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Messages Processed Today</span>
          <div className="flex justify-between items-baseline">
            <span className="text-2xl font-black text-white">1,482</span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">
              +18.4%
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Across 10 Connected Channels</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2 bg-[#0c0724]/90">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Average AI Confidence</span>
          <div className="flex justify-between items-baseline">
            <span className="text-2xl font-black text-emerald-400">97.8%</span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">
              High Precision
            </span>
          </div>
          <ConfidenceMeter score={98} compact />
        </div>

        <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2 bg-[#0c0724]/90">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Approval Queue Pending</span>
          <div className="flex justify-between items-baseline">
            <span className="text-2xl font-black text-amber-400">{approvalQueue.length}</span>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-500/20">
              Needs Owner Review
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Low-confidence & high-value queries</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-2 bg-[#0c0724]/90">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Token & Cost Efficiency</span>
          <div className="flex justify-between items-baseline">
            <span className="text-2xl font-black text-cyan-400">$1.84 USD</span>
            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-500/20">
              342k Tokens
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Sub-300ms Average Latency</p>
        </div>
      </div>

      {/* Live AI Processing Panel (15-stage glowing pipeline) */}
      <div className="glass-card p-6 rounded-2xl border border-purple-500/30 space-y-4 bg-[#0a0620]/90">
        <LiveAIPipeline
          isRunning={isRunningPipeline}
          activeIndex={activePipelineStage}
          onStart={handleStartPipelineDemo}
          onReset={handleResetPipeline}
          queryText={activeTestQuery}
        />
      </div>

      {/* Human Approval Queue (Requirement 5) */}
      {approvalMode === "approval" && approvalQueue.length > 0 && (
        <div className="glass-card p-6 rounded-2xl border border-amber-500/30 space-y-4 bg-amber-950/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <UserCheck size={18} className="text-amber-400" />
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                Pending Human Approval Queue ({approvalQueue.length})
              </h3>
            </div>
            <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-full border border-amber-500/30">
              APPROVAL REQUIRED MODE ACTIVE
            </span>
          </div>

          <div className="space-y-4">
            {approvalQueue.map((item) => (
              <div key={item.id} className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2.5">
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-white block">{item.customer}</span>
                      <span className="text-[10px] font-mono text-cyan-400">{item.channel}</span>
                    </div>
                  </div>
                  <ConfidenceMeter score={item.confidence} compact />
                </div>

                <div className="bg-black/30 p-3 rounded-lg border border-white/5 text-xs text-gray-300">
                  <span className="text-[9px] font-bold text-gray-500 uppercase block">Inbound Query:</span>
                  "{item.query}"
                </div>

                <div className="bg-purple-950/30 p-3 rounded-lg border border-purple-500/20 space-y-2 text-xs">
                  <span className="text-[9px] font-bold text-purple-300 uppercase block">🤖 AI Suggested Reply:</span>
                  {editingReplyId === item.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editedReplyText}
                        onChange={(e) => setEditedReplyText(e.target.value)}
                        className="w-full bg-black/60 border border-purple-500 p-2 rounded text-xs text-white focus:outline-none"
                        rows={3}
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSaveEdit(item.id)}
                          className="px-3 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold"
                        >
                          Save Edit
                        </button>
                        <button
                          onClick={() => setEditingReplyId(null)}
                          className="px-3 py-1 rounded bg-white/10 text-gray-300 text-[10px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-emerald-300 font-medium leading-relaxed">
                      "{item.suggestedReply}"
                    </p>
                  )}
                </div>

                {/* Approve / Edit / Reject / Regenerate Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleApproveReply(item.id)}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1 transition shadow cursor-pointer"
                    >
                      <Check size={14} />
                      <span>Approve & Send</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingReplyId(item.id);
                        setEditedReplyText(item.suggestedReply);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleRejectReply(item.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-300 border border-red-500/30 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                    >
                      <X size={14} />
                      <span>Reject</span>
                    </button>
                    <button
                      onClick={() => handleRegenerateReply(item.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      <span>Regenerate</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px]">
                    <button
                      onClick={() => {
                        setSelectedConversation({ id: item.id, customer_id: item.customer, channel: item.channel });
                        setShowAIBrain(true);
                      }}
                      className="text-cyan-400 font-bold hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <Brain size={12} />
                      <span>AI Brain</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Channel Live Stream & Live Timeline Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MultiChannelMonitor
            onViewConversation={(msg) => {
              setSelectedConversation({ id: msg.id, customer_id: msg.customer, channel: msg.platform, last_message: { text: msg.message } });
              setShowAIBrain(true);
            }}
          />
        </div>

        <div>
          <LiveEventTimeline />
        </div>
      </div>

      {/* Analytics Chart & Knowledge Base Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Live AI Latency & Volume Telemetry</h3>
            <span className="text-[10px] text-cyan-400 font-mono">Real-time Stream</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ background: "#0c0724", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }} />
                <Area type="monotone" dataKey="messages" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLatency)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Knowledge Base Status & RAG Index */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 bg-[#0a0620]/90">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Knowledge Base & Vector Index Status</h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/20">
              5 INDEXES ONLINE
            </span>
          </div>

          <div className="space-y-2">
            {[
              { name: "Pricing_Structure_2026.pdf", chunks: "142 Vector Chunks", status: "Active (0.98 Cosine)" },
              { name: "RefundPolicy.pdf", chunks: "84 Vector Chunks", status: "Active (0.95 Cosine)" },
              { name: "FAQ_KnowledgeBase.md", chunks: "310 Vector Chunks", status: "Active (0.92 Cosine)" },
              { name: "PostgreSQL CRM History", chunks: "1,240 Customer Records", status: "Synced Live" },
              { name: "Conversation Memory Store", chunks: "4,500 Summaries", status: "Synced Live" }
            ].map((doc, idx) => (
              <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                <div className="flex items-center space-x-2">
                  <FileText size={14} className="text-purple-400" />
                  <div>
                    <span className="font-bold text-white block">{doc.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono">{doc.chunks}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Brain View Modal */}
      <AIBrainModal
        isOpen={showAIBrain}
        onClose={() => setShowAIBrain(false)}
        conversation={selectedConversation || {}}
        onReplayAI={() => {
          setShowAIBrain(false);
          setShowReplayModal(true);
        }}
      />

      {/* AI Replay Modal */}
      <AIReplayModal
        isOpen={showReplayModal}
        onClose={() => setShowReplayModal(false)}
        conversationId={selectedConversation?.id || "CONV-101"}
      />
    </div>
  );
}
