import React, { useState } from "react";
import { MessageSquare, Globe, ArrowRight, ShieldCheck, UserCheck, Eye, CheckCircle2, Clock } from "lucide-react";
import ConfidenceMeter from "./ConfidenceMeter";

export const CHANNELS_LIST = [
  { name: "WhatsApp Business", icon: "💬", color: "from-emerald-600 to-green-500", status: "Connected" },
  { name: "Telegram Bot", icon: "✈️", color: "from-blue-600 to-cyan-500", status: "Connected" },
  { name: "Email SMTP", icon: "✉️", color: "from-purple-600 to-indigo-500", status: "Connected" },
  { name: "Instagram DM", icon: "📸", color: "from-pink-600 to-rose-500", status: "Connected" },
  { name: "Facebook Messenger", icon: "💙", color: "from-blue-700 to-sky-500", status: "Connected" },
  { name: "X (Twitter) DM", icon: "🐦", color: "from-gray-700 to-gray-900", status: "Connected" },
  { name: "Slack Relays", icon: "🚀", color: "from-amber-600 to-orange-500", status: "Connected" },
  { name: "Microsoft Teams", icon: "👥", color: "from-indigo-600 to-blue-600", status: "Connected" },
  { name: "Discord Webhook", icon: "👾", color: "from-purple-700 to-indigo-600", status: "Connected" },
  { name: "Website Live Chat", icon: "🌐", color: "from-cyan-600 to-teal-500", status: "Connected" }
];

export default function MultiChannelMonitor({ onViewConversation }) {
  const [filterChannel, setFilterChannel] = useState("All");

  const [liveStreamMessages, setLiveStreamMessages] = useState([
    {
      id: "MSG-101",
      platform: "WhatsApp Business",
      icon: "💬",
      customer: "Alexander Wright",
      message: "What is your enterprise SLA and pricing for 20,000 monthly active users?",
      aiStatus: "Auto-Replied",
      replyStatus: "Delivered",
      confidence: 98,
      time: "Just now"
    },
    {
      id: "MSG-102",
      platform: "Telegram Bot",
      icon: "✈️",
      customer: "Elena Rostova",
      message: "I need to book a 1-on-1 demo with your AI solution architect tomorrow at 3 PM.",
      aiStatus: "Approval Required",
      replyStatus: "Pending Human Review",
      confidence: 72,
      time: "1 min ago"
    },
    {
      id: "MSG-103",
      platform: "Email SMTP",
      icon: "✉️",
      customer: "David K. Vance (VP Ops)",
      message: "Can we request custom SOC2 compliance documentation before signing contract?",
      aiStatus: "Auto-Replied",
      replyStatus: "Sent",
      confidence: 96,
      time: "3 mins ago"
    },
    {
      id: "MSG-104",
      platform: "Instagram DM",
      icon: "📸",
      customer: "Sophia Martinez",
      message: "Hi! Do you have a trial period for small agencies?",
      aiStatus: "Auto-Replied",
      replyStatus: "Read",
      confidence: 94,
      time: "5 mins ago"
    },
    {
      id: "MSG-105",
      platform: "Slack Relays",
      icon: "🚀",
      customer: "Marcus Sterling",
      message: "I am having issue with webhook payload signature verification in Caspian SDK.",
      aiStatus: "Escalated",
      replyStatus: "Human Takeover",
      confidence: 64,
      time: "8 mins ago"
    }
  ]);

  const filtered = filterChannel === "All"
    ? liveStreamMessages
    : liveStreamMessages.filter(m => m.platform === filterChannel);

  return (
    <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 text-left font-sans bg-[#0a0620]/90">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Globe size={18} className="text-purple-400" />
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Multi-Channel Live Stream Monitoring
            </h3>
          </div>
          <p className="text-[10px] text-gray-400">Live incoming message feed across 10 connected communication platforms</p>
        </div>

        {/* Channel Filter pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto max-w-full pb-1">
          <button
            onClick={() => setFilterChannel("All")}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
              filterChannel === "All" ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            All Channels
          </button>
          {CHANNELS_LIST.slice(0, 4).map((ch, idx) => (
            <button
              key={idx}
              onClick={() => setFilterChannel(ch.name)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition flex items-center space-x-1 cursor-pointer ${
                filterChannel === ch.name ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              <span>{ch.icon}</span>
              <span className="hidden md:inline">{ch.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stream Messages Table / Cards */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {filtered.map((msg) => {
          const isPending = msg.replyStatus.includes("Pending") || msg.aiStatus.includes("Approval");
          const isEscalated = msg.aiStatus.includes("Escalated");

          return (
            <div
              key={msg.id}
              className={`p-3.5 rounded-xl border transition flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                isPending
                  ? "bg-amber-950/20 border-amber-500/30"
                  : isEscalated
                  ? "bg-red-950/20 border-red-500/30"
                  : "bg-white/5 border-white/5 hover:border-white/10"
              }`}
            >
              {/* Channel & Customer Info */}
              <div className="flex items-start space-x-3 max-w-md">
                <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg shrink-0">
                  {msg.icon}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white">{msg.customer}</span>
                    <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-500/20">
                      {msg.platform}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 line-clamp-1 mt-0.5 font-light">
                    "{msg.message}"
                  </p>
                </div>
              </div>

              {/* Status & Confidence */}
              <div className="flex items-center space-x-4">
                <ConfidenceMeter score={msg.confidence} compact />

                <div className="text-right text-[10px]">
                  <span className={`font-bold block ${
                    isPending ? "text-amber-400" : isEscalated ? "text-red-400" : "text-emerald-400"
                  }`}>
                    {msg.aiStatus}
                  </span>
                  <span className="text-gray-400 font-mono">{msg.replyStatus}</span>
                </div>

                <button
                  onClick={() => onViewConversation && onViewConversation(msg)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                >
                  <Eye size={12} />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
