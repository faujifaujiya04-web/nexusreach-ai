import React, { useState } from "react";
import { AlertCircle, Bell, X, ArrowRight, ShieldAlert, Sparkles, User, DollarSign } from "lucide-react";

export default function SmartAlertsBanner({ onSelectAlert }) {
  const [alerts, setAlerts] = useState([
    {
      id: "ALT-1",
      type: "angry",
      color: "border-red-500/40 bg-red-950/40 text-red-300",
      badge: "🔴 Angry Customer",
      title: "Negative Sentiment Detected (-0.85)",
      desc: "Customer expressed dissatisfaction with billing portal load time on Slack.",
      time: "2 mins ago"
    },
    {
      id: "ALT-2",
      type: "approval",
      color: "border-amber-500/40 bg-amber-950/40 text-amber-300",
      badge: "⚠ Human Approval Required",
      title: "Low Confidence Response (68%)",
      desc: "Query regarding custom SLA refund terms queued for owner review.",
      time: "4 mins ago"
    },
    {
      id: "ALT-3",
      type: "refund",
      color: "border-orange-500/40 bg-orange-950/40 text-orange-300",
      badge: "🟠 Refund Request",
      title: "Refund Intent Triggered",
      desc: "WhatsApp query requested 30-day money-back guarantee policy details.",
      time: "8 mins ago"
    },
    {
      id: "ALT-4",
      type: "vip",
      color: "border-blue-500/40 bg-blue-950/40 text-blue-300",
      badge: "🔵 VIP Customer",
      title: "High-LTV Customer Connected",
      desc: "David Vance (LTV $12,450) initiated query via Email SMTP.",
      time: "12 mins ago"
    },
    {
      id: "ALT-5",
      type: "lead",
      color: "border-purple-500/40 bg-purple-950/40 text-purple-300",
      badge: "🟣 High Value Lead",
      title: "Enterprise Lead Score > 85",
      desc: "Prospect requested demo booking for 50,000 monthly user license.",
      time: "15 mins ago"
    }
  ]);

  const handleDismiss = (id) => {
    setAlerts((prev) => prev.filter(a => a.id !== id));
  };

  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2 text-left font-sans">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center space-x-1.5">
          <Bell size={12} className="text-cyan-400 animate-bounce" />
          <span>Real-time Smart Enterprise Alerts ({alerts.length})</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {alerts.slice(0, 3).map((alert) => (
          <div
            key={alert.id}
            className={`p-3.5 rounded-xl border ${alert.color} flex justify-between items-start space-x-3 shadow-lg transition hover:scale-[1.01]`}
          >
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-black/40 border border-white/10 uppercase">
                  {alert.badge}
                </span>
                <span className="text-[9px] text-gray-400 font-mono">{alert.time}</span>
              </div>
              <h4 className="text-xs font-bold text-white">{alert.title}</h4>
              <p className="text-[10px] text-gray-300 font-light leading-snug">{alert.desc}</p>
            </div>

            <button
              onClick={() => handleDismiss(alert.id)}
              className="text-gray-400 hover:text-white transition p-1 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
