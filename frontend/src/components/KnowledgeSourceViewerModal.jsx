import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Database, User, MessageSquare, X, ExternalLink, CheckCircle2, Search } from "lucide-react";

export default function KnowledgeSourceViewerModal({ isOpen, onClose, sources = [], citations = [] }) {
  const [selectedSourceIndex, setSelectedSourceIndex] = useState(0);

  if (!isOpen) return null;

  const defaultSources = [
    {
      name: "Pricing_Structure_2026.pdf",
      type: "Vector PDF",
      icon: FileText,
      match: "98.4%",
      pages: "Page 3 - Section 2.1",
      content: `[Enterprise Pricing & Scale Tiers]
NexusReach AI Enterprise Tier starts at $499/mo including 10,000 automated customer resolution credits across all 10 unified communication channels.
- Custom Sub-Agent Routing
- Sub-300ms SLA Latency
- Zero-Data Retention Model option
- 24/7 Priority SLA Escalation Guarantee`
    },
    {
      name: "RefundPolicy.pdf",
      type: "Vector PDF",
      icon: FileText,
      match: "95.1%",
      pages: "Page 1 - Section 4",
      content: `[SaaS Refund & Subscription Terms]
All Enterprise subscription tiers include a 30-day money-back guarantee. If system uptime or SLA drops below 99.9%, customers receive prorated credit automatic refunds.`
    },
    {
      name: "FAQ_KnowledgeBase.md",
      type: "Markdown RAG",
      icon: FileText,
      match: "92.0%",
      pages: "Lines 42-65",
      content: `# Frequently Asked Questions
Q: How does NexusReach AI route incoming customer queries?
A: NexusReach AI uses Gemini Multi-Agent routing to analyze intent, retrieve vector knowledge chunks, and run supervisor checks before sending responses.`
    },
    {
      name: "CRM Customer History",
      type: "PostgreSQL CRM",
      icon: User,
      match: "99.0%",
      pages: "Customer ID: CUST-9012",
      content: `[Customer Profile & Account Details]
- Lifetime Value (LTV): $12,450 USD
- Status: VIP Enterprise Lead
- Last Interaction: 2 days ago via Telegram
- Account Manager: Sarah Jenkins`
    },
    {
      name: "Previous Conversations",
      type: "Vector Memory Store",
      icon: MessageSquare,
      match: "89.5%",
      pages: "Memory Hash #8849",
      content: `[Past Conversation Summary]
User previously inquired about Caspian SDK integration for Telegram and WhatsApp webhooks. Requested pricing breakdown for 50,000 monthly messages.`
    }
  ];

  const activeSources = sources && sources.length > 0
    ? sources.map((s, idx) => typeof s === "string" ? {
        name: s,
        type: s.endsWith(".pdf") ? "Vector PDF" : s.endsWith(".md") ? "Markdown RAG" : "Database Store",
        icon: s.includes("CRM") ? User : s.includes("Conversation") ? MessageSquare : FileText,
        match: `${98 - idx * 3}%`,
        pages: `Source Match #${idx + 1}`,
        content: `Raw excerpt preview from knowledge index for source: ${s}.\nRelevant citations extracted for response generation.`
      } : s)
    : defaultSources;

  const currentSource = activeSources[selectedSourceIndex] || activeSources[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[150] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="glass-card w-full max-w-3xl bg-[#0c0724] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6 text-left text-gray-200"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white tracking-tight">Knowledge Source Viewer</h2>
                <p className="text-xs text-gray-400">Preview exact vector RAG documents & CRM context used in AI decision</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Sidebar Sources List */}
            <div className="space-y-2 border-r border-white/10 pr-2 max-h-[350px] overflow-y-auto">
              <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider block mb-2">
                Matched Sources ({activeSources.length})
              </span>
              {activeSources.map((source, idx) => {
                const Icon = source.icon || FileText;
                const isSelected = selectedSourceIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedSourceIndex(idx)}
                    className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? "bg-purple-600/20 border-purple-500 text-white shadow-md"
                        : "bg-white/5 border-white/5 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      <Icon size={16} className={isSelected ? "text-cyan-400" : "text-gray-400"} />
                      <div className="truncate">
                        <span className="text-xs font-bold block truncate">{source.name}</span>
                        <span className="text-[10px] text-gray-400 block">{source.type}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20 ml-1">
                      {source.match}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Document Preview Pane */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                <div>
                  <h3 className="text-sm font-bold text-white">{currentSource.name}</h3>
                  <span className="text-[10px] text-cyan-400 font-mono">{currentSource.pages}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Similarity Score:</span>
                  <span className="text-xs font-extrabold text-emerald-400">{currentSource.match}</span>
                </div>
              </div>

              <div className="bg-[#050314] p-4 rounded-xl border border-white/10 font-mono text-xs text-gray-300 leading-relaxed max-h-[220px] overflow-y-auto whitespace-pre-wrap">
                {currentSource.content}
              </div>

              {citations && citations.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Key Citations Used in Prompt
                  </span>
                  <div className="space-y-1 max-h-[90px] overflow-y-auto">
                    {citations.map((c, i) => (
                      <div key={i} className="text-[10px] text-purple-300 bg-purple-950/30 p-2 rounded border border-purple-500/20">
                        "{c}"
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-white/10">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-bold transition shadow-lg cursor-pointer"
            >
              Done Previewing
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
