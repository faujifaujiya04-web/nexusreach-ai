import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, ShieldCheck, Zap, DollarSign, Clock, FileText, 
  Brain, User, CheckCircle2, MessageSquare, AlertCircle, X, ChevronRight 
} from "lucide-react";

export default function ExplainAIDrawer({ isOpen, onClose, telemetry = {} }) {
  if (!isOpen) return null;

  const data = {
    requestId: telemetry.requestId || telemetry.id || "REQ-84920-NEXUS",
    customerMessage: telemetry.customerMessage || telemetry.query || telemetry.text || "Can you tell me your enterprise pricing and book a demo for tomorrow at 2 PM?",
    channel: telemetry.channel || "Telegram Bot",
    language: telemetry.language || "English (en)",
    sentiment: telemetry.sentiment || "+0.88 Positive",
    intent: telemetry.intent || "Pricing Inquiry & Demo Booking",
    crmProfile: telemetry.crmProfile || "Enterprise Lead (LTV Score: 88, Tier: VIP, Contact: Steve Jobs)",
    memoryRetrieved: telemetry.memoryRetrieved || telemetry.memoryUsed || "Pulled past 3 conversation summaries from PostgreSQL memory vector DB.",
    ragDocuments: telemetry.ragDocuments || "NexusReach Enterprise AI Product Catalog & Pricing Guide (v2.4)",
    pdfName: telemetry.pdfName || "Enterprise_Pricing_SLA_2026.pdf",
    pageNumber: telemetry.pageNumber || "Page 4, Section 2.1",
    similarityScore: telemetry.similarityScore || "0.942 (Cosine Vector Distance)",
    promptUsed: telemetry.promptUsed || `SYSTEM INSTRUCTION: You are NexusReach Enterprise Specialist.\nCONTEXT: User requested pricing & demo.\nKNOWLEDGE: Tier 1 - $499/mo (10k messages).\nREQUIREMENT: Provide structured summary and propose booking.`,
    rawGeminiResponse: telemetry.rawGeminiResponse || `Draft: Enterprise pricing starts at $499/mo for up to 10k messages. I have provisionally reserved 2 PM tomorrow for your customized solution walk-through.`,
    supervisorResult: telemetry.supervisorResult || telemetry.supervisorDecision || "Approved (0% Hallucination Index, 100% Compliance)",
    confidence: telemetry.confidence || "98.4%",
    latency: telemetry.latency || "285 ms",
    tokenUsage: telemetry.tokenUsage || "348 Tokens (140 Prompt, 208 Candidate)",
    estimatedCost: telemetry.estimatedCost || "$0.00042 USD",
    finalReply: telemetry.finalReply || "Enterprise pricing starts at $499/mo for up to 10k messages. I'd be happy to confirm 2 PM tomorrow for your solution demo!",
    deliveryStatus: telemetry.deliveryStatus || "Delivered (HTTP 200 via Caspian SDK Relay)",
    executionTime: telemetry.executionTime || "285 ms (Total End-to-End Pipeline)"
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[120] flex justify-end">
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="w-full max-w-lg bg-[#0c0724] border-l border-white/10 h-full p-6 overflow-y-auto space-y-5 text-left text-gray-200 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Sparkles size={18} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white tracking-tight">AI Execution Trace Inspector</h2>
                <p className="text-[10px] text-cyan-400 font-mono">ID: {data.requestId}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-4 gap-2">
            <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[8px] text-gray-500 font-bold uppercase block">Confidence</span>
              <span className="text-xs font-extrabold text-emerald-400">{data.confidence}</span>
            </div>
            <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[8px] text-gray-500 font-bold uppercase block">Latency</span>
              <span className="text-xs font-extrabold text-cyan-400">{data.latency}</span>
            </div>
            <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[8px] text-gray-500 font-bold uppercase block">Tokens</span>
              <span className="text-[10px] font-extrabold text-purple-300 truncate block">{data.tokenUsage.split(" ")[0]}</span>
            </div>
            <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[8px] text-gray-500 font-bold uppercase block">Cost</span>
              <span className="text-xs font-extrabold text-amber-400">{data.estimatedCost}</span>
            </div>
          </div>

          {/* Customer Message & Channel Section */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">1. Inbound Request Payload</h3>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-2">
              <div>
                <span className="text-[9px] text-gray-500 font-bold uppercase block">Customer Message</span>
                <p className="text-white font-medium italic mt-0.5">"{data.customerMessage}"</p>
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-2">
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Channel</span>
                  <span className="text-cyan-400 font-semibold">{data.channel}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Language</span>
                  <span className="text-white">{data.language}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Sentiment</span>
                  <span className="text-emerald-400 font-semibold">{data.sentiment}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CRM Profile & Intent */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">2. Context & CRM Intelligence</h3>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-gray-500 font-bold uppercase">Detected Intent:</span>
                <span className="font-bold text-white bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30 text-[10px]">{data.intent}</span>
              </div>
              <div className="border-t border-white/5 pt-2">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">CRM Profile</span>
                <p className="text-gray-300 font-light mt-0.5">{data.crmProfile}</p>
              </div>
              <div className="border-t border-white/5 pt-2">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">Memory Retrieved</span>
                <p className="text-gray-400 text-[11px] mt-0.5">{data.memoryRetrieved}</p>
              </div>
            </div>
          </div>

          {/* Vector RAG Search */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">3. RAG Knowledge Search</h3>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-2">
              <div>
                <span className="text-[9px] text-gray-500 font-bold uppercase block">RAG Documents</span>
                <p className="text-gray-200 font-medium">{data.ragDocuments}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-2 font-mono text-[10px]">
                <div>
                  <span className="text-[8px] text-gray-500 uppercase block font-sans">PDF Name</span>
                  <span className="text-purple-300 truncate block">{data.pdfName}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase block font-sans">Page Number</span>
                  <span className="text-cyan-300">{data.pageNumber}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase block font-sans">Similarity</span>
                  <span className="text-emerald-400 font-bold">{data.similarityScore}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Prompt & Gemini Response */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">4. Gemini LLM Processing</h3>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-2">
              <div>
                <span className="text-[9px] text-gray-500 font-bold uppercase block mb-1">Prompt Used</span>
                <pre className="text-[10px] text-gray-300 bg-black/40 p-2 rounded border border-white/5 font-mono overflow-x-auto whitespace-pre-wrap">{data.promptUsed}</pre>
              </div>
              <div className="border-t border-white/5 pt-2">
                <span className="text-[9px] text-gray-500 font-bold uppercase block mb-1">Raw Gemini Response</span>
                <p className="text-[11px] text-cyan-200 bg-cyan-950/20 p-2 rounded border border-cyan-500/20 font-mono">{data.rawGeminiResponse}</p>
              </div>
            </div>
          </div>

          {/* Supervisor & Dispatch */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider text-purple-400">5. Supervisor Audit & Dispatch</h3>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Supervisor Result:</span>
                <span className="font-bold text-emerald-400 text-[11px] bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">{data.supervisorResult}</span>
              </div>
              <div className="border-t border-white/5 pt-2">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">Final Reply Sent</span>
                <p className="text-white font-medium mt-0.5">"{data.finalReply}"</p>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-2 font-mono text-[10px]">
                <div>
                  <span className="text-[8px] text-gray-500 uppercase block font-sans">Delivery Status</span>
                  <span className="text-emerald-400 font-bold">{data.deliveryStatus}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 uppercase block font-sans">Execution Time</span>
                  <span className="text-cyan-400 font-bold">{data.executionTime}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Close button */}
          <div className="pt-2">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Close Inspector Drawer
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
