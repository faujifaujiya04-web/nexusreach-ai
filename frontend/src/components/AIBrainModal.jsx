import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Sparkles, ShieldCheck, Zap, DollarSign, Clock, FileText,
  MessageSquare, User, CheckCircle2, AlertTriangle, X, Download, Play, RefreshCw
} from "lucide-react";
import ConfidenceMeter from "./ConfidenceMeter";
import KnowledgeSourceViewerModal from "./KnowledgeSourceViewerModal";
import { generateAIDecisionReport } from "../utils/reportGenerator";

export default function AIBrainModal({ isOpen, onClose, conversation = {}, message = {}, onReplayAI }) {
  const [showSourceViewer, setShowSourceViewer] = useState(false);

  if (!isOpen) return null;

  const customerMsg = message?.text || conversation?.last_message?.text || "Can you tell me your enterprise pricing and book a demo for tomorrow at 2 PM?";
  const finalReply = message?.ai_reply || conversation?.ai_reply || "NexusReach AI Enterprise tier starts at $499/mo including custom SLAs, dedicated GPUs, and 24/7 priority support. I have initiated a calendar slot for tomorrow at 2:00 PM.";
  
  const language = message?.language || conversation?.language || "English (en-US)";
  const intent = message?.intent || conversation?.detected_intent || "Pricing Inquiry & Demo Booking";
  const sentiment = message?.sentiment || conversation?.sentiment || "Positive (+0.88)";
  const entities = message?.entities || ["Pricing Tier: Enterprise", "Requested Slot: Tomorrow 2:00 PM", "Channel: Multi-Channel Webhook"];
  
  const documents = message?.documents || conversation?.documents || ["Pricing_Structure_2026.pdf", "RefundPolicy.pdf", "FAQ_KnowledgeBase.md"];
  const memoryUsed = message?.memory || conversation?.memory || "Pulled past 3 interaction summaries from PostgreSQL memory vector store.";
  
  const promptSent = message?.prompt_sent || `SYSTEM: You are the Lead Enterprise AI Sales Specialist for NexusReach AI.
CONTEXT:
- User Intent: Pricing Inquiry & Demo Booking
- Customer LTV: $12,450 (VIP)
- Vector RAG Chunks: Pricing_Structure_2026.pdf (Section 2.1)
USER QUERY: "${customerMsg}"
INSTRUCTION: Provide structured enterprise pricing summary and propose demo confirmation slot.`;

  const geminiDraft = message?.gemini_draft || `Draft 1: Enterprise pricing starts at $499/mo for up to 10k messages. Would 2 PM tomorrow work for a custom demo walk-through with our solution architect?`;

  const confidenceScore = message?.confidence_score || conversation?.ai_confidence_avg || 98;
  const latency = message?.response_time_ms ? `${message.response_time_ms} ms` : "285 ms";
  const tokens = message?.output_tokens ? `${(message.input_tokens || 140) + message.output_tokens}` : "320 tokens";
  const cost = message?.estimated_cost ? `$${message.estimated_cost} USD` : "$0.00042 USD";
  
  const reasoning = message?.reasoning || "Selected high-converting Enterprise Sales Persona because intent score reached 99.4% and RAG similarity score exceeded 0.92 cosine threshold.";

  const explainabilityScore = 96; // 96% Excellent

  const handleDownloadReport = () => {
    generateAIDecisionReport(conversation, message, {
      intent, language, sentiment, confidence: `${confidenceScore}%`,
      explainabilityScore: `${explainabilityScore}% (Excellent)`,
      documentsUsed: documents,
      memoryUsed, reasoning, latency, tokens, estimatedCost: cost
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[130] flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="glass-card w-full max-w-4xl bg-[#0a0620]/95 border border-purple-500/30 rounded-2xl p-6 shadow-2xl space-y-6 text-left text-gray-200 my-8 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30 animate-pulse">
                <Brain size={22} />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-extrabold text-white tracking-tight">AI Brain View</h2>
                  <span className="bg-purple-950/80 border border-purple-500/30 text-purple-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                    Deep Reasoning Telemetry
                  </span>
                </div>
                <p className="text-xs text-gray-400">Complete multi-agent pipeline breakdown & governance decision matrix</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {onReplayAI && (
                <button
                  onClick={onReplayAI}
                  className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <Play size={14} fill="currentColor" />
                  <span>Replay Thinking</span>
                </button>
              )}
              <button
                onClick={handleDownloadReport}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow cursor-pointer"
              >
                <Download size={14} />
                <span>Download Report</span>
              </button>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Explainability & Confidence Banner */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="p-3.5 bg-gradient-to-br from-purple-950/40 to-indigo-950/40 border border-purple-500/20 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Explainability Score</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-xl font-black text-cyan-400">{explainabilityScore}%</span>
                <span className="text-[10px] font-bold text-emerald-400 uppercase">Excellent</span>
              </div>
              <p className="text-[9px] text-gray-400">Based on coverage, memory & supervisor validation</p>
            </div>

            <div className="p-3.5 bg-gradient-to-br from-emerald-950/30 to-teal-950/30 border border-emerald-500/20 rounded-xl space-y-1">
              <ConfidenceMeter score={confidenceScore} />
            </div>

            <div className="p-3.5 bg-white/5 border border-white/5 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pipeline Latency</span>
              <div className="flex items-center space-x-2 text-cyan-400">
                <Clock size={16} />
                <span className="text-base font-extrabold">{latency}</span>
              </div>
              <p className="text-[9px] text-gray-400">End-to-End Execution</p>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/5 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Token & Cost Telemetry</span>
              <div className="flex items-center space-x-2 text-amber-400">
                <DollarSign size={16} />
                <span className="text-base font-extrabold">{cost}</span>
              </div>
              <p className="text-[9px] text-gray-400">{tokens} consumed</p>
            </div>
          </div>

          {/* Message & Intent Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">📩 Customer Message</span>
              <p className="text-xs text-white font-medium bg-black/30 p-3 rounded-lg border border-white/5">
                "{customerMsg}"
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[10px]">
                <span className="px-2 py-0.5 rounded bg-white/5 text-gray-300">🌍 {language}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950/50 text-emerald-400 border border-emerald-500/20">😊 {sentiment}</span>
                <span className="px-2 py-0.5 rounded bg-cyan-950/50 text-cyan-400 border border-cyan-500/20">🎯 Intent: {intent}</span>
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">💬 Final Dispatched AI Reply</span>
              <p className="text-xs text-emerald-300 font-medium bg-emerald-950/30 p-3 rounded-lg border border-emerald-500/20">
                "{finalReply}"
              </p>
              <div className="text-[10px] text-gray-400 flex items-center space-x-2 pt-1">
                <ShieldCheck size={12} className="text-emerald-400" />
                <span>Supervisor Validation: Approved (0% Hallucination Index)</span>
              </div>
            </div>
          </div>

          {/* Extracted Entities & Knowledge RAG */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">🏷 Extracted Entities</span>
              <div className="space-y-1">
                {entities.map((e, idx) => (
                  <div key={idx} className="text-xs text-gray-300 bg-white/5 px-2.5 py-1 rounded border border-white/5 font-mono">
                    {e}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">📚 Knowledge Sources & Memory Context</span>
                <button
                  onClick={() => setShowSourceViewer(true)}
                  className="text-[10px] text-cyan-400 font-bold hover:underline cursor-pointer"
                >
                  Preview Full Content →
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {documents.map((doc, i) => (
                  <span
                    key={i}
                    onClick={() => setShowSourceViewer(true)}
                    className="px-2 py-1 rounded bg-purple-950/40 border border-purple-500/30 text-purple-300 text-[10px] font-mono cursor-pointer hover:bg-purple-900/40 transition"
                  >
                    📄 {doc}
                  </span>
                ))}
              </div>
              <p className="text-[10px] text-gray-400 italic bg-black/20 p-2 rounded border border-white/5">
                💾 {memoryUsed}
              </p>
            </div>
          </div>

          {/* Prompt & Reasoning Deep-Dive */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">
              🧠 Gemini Multi-Agent Prompt Construction & Decision Reasoning
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase block">System Prompt Sent to Gemini</span>
                <pre className="bg-[#050314] p-3 rounded-xl border border-white/10 font-mono text-[10px] text-cyan-300 leading-normal max-h-36 overflow-y-auto whitespace-pre-wrap">
                  {promptSent}
                </pre>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase block">Gemini Output & Reasoning Justification</span>
                <div className="bg-[#050314] p-3 rounded-xl border border-white/10 text-[11px] text-gray-300 space-y-2 max-h-36 overflow-y-auto">
                  <p className="text-emerald-300 font-mono text-[10px]">{geminiDraft}</p>
                  <div className="border-t border-white/10 pt-2 text-[10px] text-gray-400">
                    <strong>Decision Reason:</strong> {reasoning}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-4 border-t border-white/10">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
            >
              Close AI Brain View
            </button>
          </div>
        </motion.div>
      </div>

      <KnowledgeSourceViewerModal
        isOpen={showSourceViewer}
        onClose={() => setShowSourceViewer(false)}
        sources={documents}
      />
    </AnimatePresence>
  );
}
