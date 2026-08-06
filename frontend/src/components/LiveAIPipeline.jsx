import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Clock, Play, Pause, RotateCcw, Sparkles, ShieldCheck,
  Cpu, MessageSquare, Zap, Layers, Activity, X, ChevronRight, AlertCircle
} from "lucide-react";

export const PIPELINE_15_STAGES = [
  { 
    id: 1, name: "Incoming Customer Message", icon: "📩", category: "Ingestion", desc: "Captures payload via Caspian SDK omnichannel webhook.",
    inputs: 'Raw Webhook Payload { channel: "Telegram", text: "Can you tell me pricing and book demo?" }',
    outputs: 'Normalized Caspian Message Object { msgId: "MSG-9920", body: "...", senderId: "STEVE_JOBS" }',
    reasoning: "Omnichannel listener decrypted and parsed Caspian HTTP payload headers in 4ms.",
    timing: "4 ms", status: "Completed (200 OK)", errors: "None (0 errors)", dependencies: "Client Gateway -> Caspian SDK Receiver"
  },
  { 
    id: 2, name: "Language Detection", icon: "🌍", category: "Analysis", desc: "Detects query language and text encoding (EN, HI, ES, AR, etc.).",
    inputs: 'Normalized Message text: "Can you tell me your enterprise pricing and book a demo for tomorrow at 2 PM?"',
    outputs: 'Language Code: "en-US", Confidence: 0.99, Script: Latin-Unicode',
    reasoning: "FastText & Gemini language model evaluated n-gram token distribution to identify English.",
    timing: "12 ms", status: "Completed", errors: "None", dependencies: "Stage #1 (Incoming Message)"
  },
  { 
    id: 3, name: "Sentiment Analysis", icon: "😊", category: "Analysis", desc: "Calculates emotional polarity score (+0.88 Positive).",
    inputs: 'Text: "Can you tell me your enterprise pricing and book a demo for tomorrow at 2 PM?"',
    outputs: 'Polarity Score: +0.88 (Strong Positive / Purchase Intent), Urgency Index: High',
    reasoning: "VADER & Gemini Sentiment classifier parsed phrase patterns and identified high positive interest.",
    timing: "18 ms", status: "Completed", errors: "None", dependencies: "Stage #2 (Language Detection)"
  },
  { 
    id: 4, name: "Intent Classification", icon: "🎯", category: "Analysis", desc: "Classifies query into Sales, Support, or Calendar scheduling.",
    inputs: 'Enriched Text & Sentiment Score +0.88',
    outputs: 'Primary Intent: "Pricing Inquiry", Secondary Intent: "Demo Scheduling", Confidence: 98.4%',
    reasoning: "Multi-head semantic classifier matched prompt embeddings to Sales & Booking clusters.",
    timing: "22 ms", status: "Completed", errors: "None", dependencies: "Stage #3 (Sentiment Analysis)"
  },
  { 
    id: 5, name: "Customer Profile Lookup", icon: "👤", category: "Context", desc: "Retrieves CRM profile, LTV score, and historical tags.",
    inputs: 'Sender ID: "STEVE_JOBS_TEL"',
    outputs: 'CRM Record { name: "Steve Jobs", Tier: "VIP Enterprise", LeadScore: 85, LTV: "$120,000" }',
    reasoning: "Queried PostgreSQL customer profile ledger to retrieve historical tier & contact metadata.",
    timing: "15 ms", status: "Completed", errors: "None", dependencies: "Stage #1 & #4"
  },
  { 
    id: 6, name: "Knowledge Base / RAG Search", icon: "📚", category: "RAG", desc: "Queries vector database for policy and technical manuals.",
    inputs: 'Query Embedding Vector (1536 dim) for "enterprise pricing and demo scheduling"',
    outputs: 'Top Matches [ "Pricing_Structure_2026.pdf (Similarity: 0.942)", "Caspian_SDK_Guide.pdf (Similarity: 0.889)" ]',
    reasoning: "Executed HNSW ANN similarity search in pgvector database yielding 2 relevant chunks.",
    timing: "45 ms", status: "Completed", errors: "None", dependencies: "Stage #4 (Intent Classification)"
  },
  { 
    id: 7, name: "Context Memory Retrieval", icon: "🧠", category: "Memory", desc: "Fetches past conversation summaries from memory store.",
    inputs: 'Session Thread ID: "TH-84920"',
    outputs: 'Context Memory [ "User previously inquired about Caspian Webhook integration on 2026-07-28." ]',
    reasoning: "Pulled top 3 conversation summary embeddings from long-term memory store.",
    timing: "18 ms", status: "Completed", errors: "None", dependencies: "Stage #5 (Customer Profile)"
  },
  { 
    id: 8, name: "Gemini Multi-Agent Processing", icon: "🤖", category: "Routing", desc: "Selects domain specialist LLM sub-agent (Sales Specialist).",
    inputs: 'Routing matrix for intent "Pricing Inquiry & Demo Booking"',
    outputs: 'Selected Agent: "Gemini Sales & Lead Qualification Specialist (Agent-01)"',
    reasoning: "Multi-agent router assigned task to Sales Agent based on intent weight and skill matrix.",
    timing: "8 ms", status: "Completed", errors: "None", dependencies: "Stage #4, #6, #7"
  },
  { 
    id: 9, name: "Prompt Construction", icon: "📝", category: "Execution", desc: "Assembles system prompt, RAG citations, and memory context.",
    inputs: 'Base System Prompt + RAG Chunks + Customer Profile + Memory History',
    outputs: 'Final System Prompt String (140 Tokens): "You are NexusReach Specialist. Answer pricing and confirm slot..."',
    reasoning: "Templating engine injected RAG citations and customer LTV rules into prompt context.",
    timing: "6 ms", status: "Completed", errors: "None", dependencies: "Stage #6, #7, #8"
  },
  { 
    id: 10, name: "AI Response Generation", icon: "💬", category: "Execution", desc: "Synthesizes structured draft reply using Gemini LLM.",
    inputs: 'Assembled Prompt Payload sent to Gemini 2.0 Flash API',
    outputs: 'Raw Gemini Draft: "Enterprise pricing starts at $499/mo for up to 10k messages. Would 2 PM tomorrow work for a demo?"',
    reasoning: "Gemini 2.0 Flash generated response text in 185ms using temperature 0.2.",
    timing: "185 ms", status: "Completed", errors: "None", dependencies: "Stage #9 (Prompt Construction)"
  },
  { 
    id: 11, name: "Supervisor Validation", icon: "🛡", category: "Safety", desc: "Evaluates draft against 0% hallucination & compliance rules.",
    inputs: 'Gemini Draft + Ground Truth RAG Citations',
    outputs: 'Supervisor Verdict: "APPROVED", Hallucination Index: 0.00, Policy Score: 100%',
    reasoning: "Supervisor LLM verified draft statements against PDF pricing source and verified 0% hallucination.",
    timing: "35 ms", status: "Completed", errors: "None", dependencies: "Stage #10 (AI Response Generation)"
  },
  { 
    id: 12, name: "Confidence Calculation", icon: "📊", category: "Telemetry", desc: "Computes answer confidence score (98.4% High).",
    inputs: 'RAG Similarity + Supervisor Score + Intent Match Weight',
    outputs: 'Final Confidence Score: 98.4% (Threshold > 85% for Autonomous Dispatch)',
    reasoning: "Weighted score formula evaluated RAG cosine metric (0.94) and supervisor clean pass.",
    timing: "5 ms", status: "Completed", errors: "None", dependencies: "Stage #11 (Supervisor Validation)"
  },
  { 
    id: 13, name: "Reply Sent", icon: "📤", category: "Dispatch", desc: "Dispatches response payload through connected channel.",
    inputs: 'Approved Reply Text + Channel: "Telegram Bot"',
    outputs: 'Caspian Outbound Dispatch Result: HTTP 200 OK { delivered: true, messageId: "OUT-9941" }',
    reasoning: "Caspian SDK Webhook gateway pushed message payload back to customer Telegram API.",
    timing: "28 ms", status: "Completed (200 OK)", errors: "None", dependencies: "Stage #12 (Confidence Calculation)"
  },
  { 
    id: 14, name: "Analytics Updated", icon: "📈", category: "Telemetry", desc: "Logs tokens, latency, cost, and updates conversion metrics.",
    inputs: 'Execution Metrics { tokens: 348, cost: "$0.00042", latency: 285ms }',
    outputs: 'Database Audit Log Recorded & Executive Analytics Counters Incremented',
    reasoning: "Logged total token usage and updated real-time analytics dashboard charts.",
    timing: "8 ms", status: "Completed", errors: "None", dependencies: "Stage #13 (Reply Sent)"
  },
  { 
    id: 15, name: "Pipeline Complete", icon: "✅", category: "Dispatch", desc: "Confirms end-to-end processing and updates CRM status.",
    inputs: 'Pipeline Execution Summary',
    outputs: 'Pipeline State: IDLE_COMPLETE (Total Elapsed Time: 285 ms)',
    reasoning: "All 15 pipeline stages completed cleanly. Closed active thread execution context.",
    timing: "2 ms", status: "Completed", errors: "None", dependencies: "Stage #1 through #14"
  }
];

export default function LiveAIPipeline({ isRunning = false, activeIndex = -1, onStart, onReset, queryText = "" }) {
  const [stageTimestamps, setStageTimestamps] = useState({});
  const [selectedStage, setSelectedStage] = useState(null);

  useEffect(() => {
    if (activeIndex >= 0) {
      const now = new Date();
      const timeStr = now.toTimeString().split(" ")[0] + `.${Math.floor(now.getMilliseconds() / 100)}`;
      setStageTimestamps((prev) => ({
        ...prev,
        [activeIndex]: timeStr
      }));
    } else if (activeIndex === -1) {
      setStageTimestamps({});
    }
  }, [activeIndex]);

  return (
    <div className="space-y-6 text-left font-sans relative">
      {/* Top Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
        <div>
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isRunning ? "bg-cyan-400" : "bg-purple-400"} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${isRunning ? "bg-cyan-500" : "bg-purple-500"}`}></span>
            </span>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Live AI Processing Panel</h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">Real-time animated 15-stage Gemini multi-agent reasoning pipeline (Click any stage for full telemetry)</p>
        </div>

        <div className="flex items-center space-x-3">
          {onStart && (
            <button
              onClick={onStart}
              disabled={isRunning}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg shadow-purple-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Play size={14} fill="white" />
              <span>{isRunning ? "Pipeline Processing..." : "Simulate Incoming Message"}</span>
            </button>
          )}
          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {queryText && (
        <div className="bg-[#050314] p-3.5 rounded-xl border border-cyan-500/30 flex justify-between items-center text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase">Active Payload:</span>
            <span className="text-white font-medium italic">"{queryText}"</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/20">
            {isRunning ? "STATUS: PROCESSING" : activeIndex >= 14 ? "STATUS: DISPATCHED" : "STATUS: IDLE"}
          </span>
        </div>
      )}

      {/* Pipeline Grid & Stepper Flow */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {PIPELINE_15_STAGES.map((stage, idx) => {
          const isCompleted = activeIndex > idx || activeIndex === 14;
          const isCurrent = activeIndex === idx && isRunning;
          const timestamp = stageTimestamps[idx] || (isCompleted ? "Completed" : "--:--:--");

          return (
            <motion.div
              key={stage.id}
              onClick={() => setSelectedStage(stage)}
              initial={false}
              animate={{
                scale: isCurrent ? 1.04 : 1,
                borderColor: isCurrent ? "#06b6d4" : isCompleted ? "#10b981" : "rgba(255,255,255,0.08)"
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className={`relative p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 cursor-pointer hover:border-cyan-400/50 hover:bg-white/10 ${
                isCurrent
                  ? "bg-gradient-to-b from-cyan-950/70 to-purple-950/70 border-cyan-400 shadow-xl shadow-cyan-500/20 ring-1 ring-cyan-400"
                  : isCompleted
                  ? "bg-emerald-950/20 border-emerald-500/30 text-gray-200"
                  : "bg-white/5 border-white/5 text-gray-500"
              }`}
            >
              <div>
                {/* Header info */}
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xl">{stage.icon}</span>
                  <div className="flex items-center space-x-1">
                    {isCompleted ? (
                      <CheckCircle2 size={14} className="text-emerald-400 animate-bounce" />
                    ) : isCurrent ? (
                      <Sparkles size={14} className="text-cyan-400 animate-spin" />
                    ) : (
                      <span className="text-[9px] font-mono text-gray-500">#{stage.id}</span>
                    )}
                  </div>
                </div>

                <h4 className={`text-xs font-extrabold leading-tight mb-1 ${isCurrent ? "text-cyan-300" : isCompleted ? "text-white" : "text-gray-400"}`}>
                  {stage.name}
                </h4>
                <p className="text-[10px] text-gray-400 font-light line-clamp-2 leading-tight">
                  {stage.desc}
                </p>
              </div>

              {/* Footer Timestamp */}
              <div className="border-t border-white/5 pt-2 mt-3 flex justify-between items-center text-[9px] font-mono">
                <span className="text-gray-500 uppercase">{stage.category}</span>
                <span className={isCompleted ? "text-emerald-400 font-bold" : isCurrent ? "text-cyan-400 font-bold animate-pulse" : "text-gray-600"}>
                  {timestamp}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Stage Detail Modal */}
      <AnimatePresence>
        {selectedStage && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card max-w-xl w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-5 relative text-gray-200"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{selectedStage.icon}</span>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Stage #{selectedStage.id}: {selectedStage.name}</h3>
                    <span className="text-[10px] text-cyan-400 font-mono uppercase bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
                      Category: {selectedStage.category}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStage(null)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Status & Timing Banner */}
              <div className="grid grid-cols-3 gap-3 bg-white/5 p-3 rounded-2xl border border-white/5 text-xs">
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Stage Status</span>
                  <span className="text-emerald-400 font-bold">{selectedStage.status}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Execution Latency</span>
                  <span className="text-cyan-400 font-bold font-mono">{selectedStage.timing}</span>
                </div>
                <div>
                  <span className="text-[8px] text-gray-500 font-bold uppercase block">Error Log</span>
                  <span className="text-emerald-400 font-semibold">{selectedStage.errors}</span>
                </div>
              </div>

              {/* Inputs & Outputs */}
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-purple-400 font-bold uppercase block">Stage Inputs</span>
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-[11px] text-purple-200">
                    {selectedStage.inputs}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-cyan-400 font-bold uppercase block">Stage Outputs</span>
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-[11px] text-cyan-200">
                    {selectedStage.outputs}
                  </div>
                </div>
              </div>

              {/* Reasoning & Dependencies */}
              <div className="space-y-3 text-xs border-t border-white/5 pt-3">
                <div>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase block mb-1">Reasoning & Logic</span>
                  <p className="text-gray-300 font-light leading-relaxed">{selectedStage.reasoning}</p>
                </div>

                <div className="flex justify-between items-center bg-purple-950/20 p-2.5 rounded-xl border border-purple-500/20 text-[10px] font-mono">
                  <span className="text-gray-400 font-sans">Pipeline Dependencies:</span>
                  <span className="text-purple-300">{selectedStage.dependencies}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setSelectedStage(null)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Telemetry Details
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
