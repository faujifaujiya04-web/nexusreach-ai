import React, { useState } from "react";
import { 
  Mail, Send, Layers, RefreshCw, CheckCircle2, AlertCircle, Settings, RotateCcw, 
  MessageSquare, Globe, Smartphone, Shield, Zap, Sparkles, User, Hash, X, Wifi
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const INITIAL_CHANNELS = [
  { id: "gmail", name: "Gmail API", category: "Email", desc: "Native Google Workspace OAuth2 integration.", status: true, health: "99.9% Healthy", webhook: "Active Listener", lastSync: "1 min ago", latency: "140ms", count: 184, aiStatus: "Active", humanMode: "Auto" },
  { id: "outlook", name: "Microsoft Outlook", category: "Email", desc: "Microsoft 365 Exchange mail listener.", status: true, health: "99.8% Healthy", webhook: "Active Listener", lastSync: "3 mins ago", latency: "180ms", count: 96, aiStatus: "Active", humanMode: "Auto" },
  { id: "smtp", name: "SMTP Email Server", category: "Email", desc: "Monitors raw SMTP/IMAP mail relays.", status: true, health: "100% Healthy", webhook: "Active Listener", lastSync: "Just now", latency: "210ms", count: 342, aiStatus: "Active", humanMode: "Auto" },
  { id: "telegram", name: "Telegram Bot Gateway", category: "Messenger", desc: "Integrates BotFather webhook stream.", status: true, health: "100% Healthy", webhook: "Active Listener", lastSync: "Just now", latency: "90ms", count: 680, aiStatus: "Active", humanMode: "Auto" },
  { id: "whatsapp", name: "WhatsApp Business API", category: "Messenger", desc: "Meta Cloud API direct channel.", status: true, health: "99.9% Healthy", webhook: "Active Listener", lastSync: "2 mins ago", latency: "120ms", count: 420, aiStatus: "Active", humanMode: "Auto" },
  { id: "facebook", name: "Facebook Messenger", category: "Social", desc: "Binds Meta Page inbox webhooks.", status: true, health: "99.5% Healthy", webhook: "Active Listener", lastSync: "5 mins ago", latency: "160ms", count: 210, aiStatus: "Active", humanMode: "Auto" },
  { id: "instagram", name: "Instagram Direct Messages", category: "Social", desc: "Handles IG client messages automatically.", status: true, health: "99.6% Healthy", webhook: "Active Listener", lastSync: "4 mins ago", latency: "150ms", count: 310, aiStatus: "Active", humanMode: "Auto" },
  { id: "twitter", name: "X (Twitter) DMs", category: "Social", desc: "Listens to X API v2 Direct Messages.", status: false, health: "Offline", webhook: "Inactive", lastSync: "1 hour ago", latency: "—", count: 0, aiStatus: "Paused", humanMode: "Manual" },
  { id: "linkedin", name: "LinkedIn Messaging", category: "Social", desc: "InMail & Page messaging integrations.", status: false, health: "Offline", webhook: "Inactive", lastSync: "Never", latency: "—", count: 0, aiStatus: "Paused", humanMode: "Manual" },
  { id: "slack", name: "Slack Workspaces", category: "Team", desc: "Connects Slack channels & bot events.", status: true, health: "99.9% Healthy", webhook: "Active Listener", lastSync: "12 mins ago", latency: "110ms", count: 145, aiStatus: "Active", humanMode: "Auto" },
  { id: "discord", name: "Discord Server Bot", category: "Team", desc: "Listens to guild support threads.", status: false, health: "Offline", webhook: "Inactive", lastSync: "2 hours ago", latency: "—", count: 0, aiStatus: "Paused", humanMode: "Manual" },
  { id: "teams", name: "Microsoft Teams", category: "Team", desc: "Enterprise Teams Bot Framework.", status: false, health: "Offline", webhook: "Inactive", lastSync: "Never", latency: "—", count: 0, aiStatus: "Paused", humanMode: "Manual" },
  { id: "sms", name: "Twilio SMS Gateway", category: "Mobile", desc: "Sends & receives cellular SMS text messages.", status: false, health: "Offline", webhook: "Inactive", lastSync: "Never", latency: "—", count: 0, aiStatus: "Paused", humanMode: "Manual" },
  { id: "webchat", name: "Web Chat Widget", category: "Web", desc: "Embeddable JS widget for your web app.", status: true, health: "100% Healthy", webhook: "Active Listener", lastSync: "Just now", latency: "45ms", count: 890, aiStatus: "Active", humanMode: "Auto" },
  { id: "contactforms", name: "Website Contact Forms", category: "Web", desc: "Captures lead form submissions natively.", status: true, health: "99.7% Healthy", webhook: "Active Listener", lastSync: "10 mins ago", latency: "310ms", count: 125, aiStatus: "Active", humanMode: "Auto" },
  { id: "caspian", name: "Caspian Custom Webhooks", category: "API", desc: "Normalized multi-channel Caspian SDK relay.", status: true, health: "100% Healthy", webhook: "Active Listener", lastSync: "Just now", latency: "30ms", count: 1420, aiStatus: "Active", humanMode: "Auto" }
];

export default function ChannelsPage() {
  const [channels, setChannels] = useState(INITIAL_CHANNELS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [testResultModal, setTestResultModal] = useState(null);

  const categories = ["All", "Email", "Messenger", "Social", "Team", "Mobile", "Web", "API"];

  const handleReconnect = (id) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: true,
              health: "100% Healthy",
              webhook: "Active Listener",
              lastSync: "Just now",
              latency: "110ms",
              aiStatus: "Active",
              humanMode: "Auto"
            }
          : c
      )
    );
  };

  const handleDisconnect = (id) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: false,
              health: "Offline",
              webhook: "Inactive",
              lastSync: "Offline",
              latency: "—",
              aiStatus: "Paused",
              humanMode: "Manual"
            }
          : c
      )
    );
  };

  const handleTestConnection = (chan) => {
    setTestResultModal({
      name: chan.name,
      status: chan.status ? "SUCCESS (HTTP 200 OK)" : "OFFLINE (Connection Closed)",
      pingLatency: chan.status ? chan.latency : "Timeout",
      webhookStatus: chan.status ? "Active (Receiving Handshake Callbacks)" : "Inactive",
      sslStatus: chan.status ? "TLS 1.3 Certified" : "Unverified"
    });
  };

  const filteredChannels = selectedCategory === "All"
    ? channels
    : channels.filter((c) => c.category === selectedCategory);

  const connectedCount = channels.filter((c) => c.status).length;

  return (
    <div className="space-y-6 text-left p-2 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers size={18} />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Connected Relays & Channels</h1>
          </div>
          <p className="text-xs text-gray-400 mt-1 font-light">
            Unified communication grid connected to Caspian SDK & Gemini multi-agent intent router ({connectedCount} / {channels.length} Connected)
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of 16 Channels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredChannels.map((chan) => (
          <motion.div
            key={chan.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-card p-5 rounded-2xl border transition-all duration-200 relative flex flex-col justify-between h-[340px] bg-[#0a0620]/90 ${
              chan.status
                ? "border-purple-500/30 shadow-lg shadow-purple-500/5 hover:border-purple-500/60"
                : "border-white/5 opacity-60 hover:opacity-100"
            }`}
          >
            {/* Header */}
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-2.5">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                    chan.status ? "bg-purple-600/20 border-purple-500/30 text-cyan-300" : "bg-white/5 border-white/10 text-gray-500"
                  }`}>
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest block">{chan.category}</span>
                    <h4 className="text-xs font-extrabold text-white leading-tight">{chan.name}</h4>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                  chan.status ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" : "bg-red-950/40 text-red-400 border border-red-500/20"
                }`}>
                  {chan.status ? "Connected" : "Disconnected"}
                </span>
              </div>

              <p className="text-[10px] text-gray-400 leading-normal font-light line-clamp-2">{chan.desc}</p>
            </div>

            {/* Detailed Telemetry Parameters */}
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-[10px] space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Connection Health:</span>
                <span className={`font-bold ${chan.status ? "text-emerald-400" : "text-gray-500"}`}>{chan.health}</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-1">
                <span className="text-gray-500">Webhook Status:</span>
                <span className="text-cyan-300 font-mono">{chan.webhook}</span>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-1 text-center text-[9px] font-mono border-t border-white/5 pt-2">
              <div>
                <span className="text-gray-500 block uppercase font-sans">Last Sync</span>
                <span className="text-white font-bold">{chan.lastSync}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase font-sans">Messages Today</span>
                <span className="text-cyan-400 font-bold">{chan.status ? chan.count : "0"}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase font-sans">Latency</span>
                <span className="text-purple-300 font-bold">{chan.latency}</span>
              </div>
            </div>

            {/* Action Buttons: Reconnect, Disconnect, Test Connection */}
            <div className="border-t border-white/5 pt-3 flex items-center justify-between gap-1.5">
              {chan.status ? (
                <button
                  type="button"
                  onClick={() => handleDisconnect(chan.id)}
                  className="flex-1 py-1.5 bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleReconnect(chan.id)}
                  className="flex-1 py-1.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
                >
                  Reconnect
                </button>
              )}

              <button
                type="button"
                onClick={() => handleTestConnection(chan)}
                className="py-1.5 px-2.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-lg text-[10px] font-bold transition cursor-pointer"
              >
                Test Connection
              </button>
            </div>

          </motion.div>
        ))}
      </div>

      {/* Test Connection Modal */}
      <AnimatePresence>
        {testResultModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card max-w-md w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-5 relative text-gray-200"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <Wifi size={20} className="text-cyan-400 animate-pulse" />
                  <h3 className="text-base font-extrabold text-white">Connection Diagnostic: {testResultModal.name}</h3>
                </div>
                <button
                  onClick={() => setTestResultModal(null)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Handshake Result</span>
                  <span className="text-emerald-400 font-bold font-mono">{testResultModal.status}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[9px] text-gray-500 font-bold uppercase block">Ping Latency</span>
                    <span className="text-cyan-400 font-bold font-mono">{testResultModal.pingLatency}</span>
                  </div>
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[9px] text-gray-500 font-bold uppercase block">Security Handshake</span>
                    <span className="text-purple-300 font-mono text-[10px]">{testResultModal.sslStatus}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setTestResultModal(null)}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Diagnostic Test
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
