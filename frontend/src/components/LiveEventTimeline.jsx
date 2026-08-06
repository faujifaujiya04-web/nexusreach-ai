import React from "react";
import { Clock, CheckCircle2, ArrowDown, Activity } from "lucide-react";

export default function LiveEventTimeline({ events = [] }) {
  const defaultEvents = [
    { time: "10:15:03", label: "Customer Message Received", icon: "📩", detail: "Payload received from Telegram Bot API" },
    { time: "10:15:03", label: "Language Detected", icon: "🌍", detail: "Detected English (en-US) with 99.8% precision" },
    { time: "10:15:04", label: "Intent Classified", icon: "🎯", detail: "Intent: Sales & Enterprise Pricing Inquiry" },
    { time: "10:15:04", label: "Knowledge Search (RAG)", icon: "📚", detail: "Matched Pricing_Structure_2026.pdf (Match 98.4%)" },
    { time: "10:15:05", label: "Gemini Response Generated", icon: "🧠", detail: "Multi-Agent Gemini 1.5 Pro synthesis" },
    { time: "10:15:05", label: "Supervisor Approved", icon: "🛡", detail: "0% Hallucination Index verified" },
    { time: "10:15:06", label: "Reply Delivered", icon: "✅", detail: "Response dispatched to customer device" }
  ];

  const activeEvents = events && events.length > 0 ? events : defaultEvents;

  return (
    <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 text-left font-sans bg-[#0a0620]/90">
      <div className="flex justify-between items-center border-b border-white/10 pb-3">
        <div className="flex items-center space-x-2">
          <Activity size={18} className="text-cyan-400 animate-pulse" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Live AI Event Timeline</h3>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded">
          LIVE STREAM
        </span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-purple-500 before:via-cyan-500 before:to-emerald-500">
        {activeEvents.map((evt, idx) => (
          <div key={idx} className="relative flex items-start space-x-3 group">
            {/* Timeline Node Dot */}
            <div className="absolute -left-[21px] top-0.5 h-4 w-4 rounded-full bg-[#0c0724] border-2 border-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/50 group-hover:scale-125 transition">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400"></div>
            </div>

            <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/5 group-hover:border-purple-500/30 transition">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <span>{evt.icon}</span>
                  <span>{evt.label}</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-400 font-bold flex items-center space-x-1">
                  <Clock size={10} />
                  <span>{evt.time}</span>
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-light">{evt.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
