import React from "react";
import { AlertTriangle, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function ConfidenceMeter({ score = 95, showRecommendation = true, compact = false }) {
  const numericScore = typeof score === "number" ? score : parseFloat(score) || 95;

  let colorClass = "bg-emerald-500 text-emerald-400 border-emerald-500/30";
  let barGradient = "from-emerald-600 to-teal-400";
  let statusText = "High Confidence";
  let isLow = false;

  if (numericScore >= 95) {
    colorClass = "bg-emerald-500 text-emerald-400 border-emerald-500/30";
    barGradient = "from-emerald-600 to-teal-400";
    statusText = "High Confidence";
  } else if (numericScore >= 75) {
    colorClass = "bg-amber-500 text-amber-400 border-amber-500/30";
    barGradient = "from-amber-600 to-yellow-400";
    statusText = "Moderate Confidence";
  } else {
    colorClass = "bg-red-500 text-red-400 border-red-500/30";
    barGradient = "from-red-600 to-rose-400";
    statusText = "Low Confidence";
    isLow = true;
  }

  if (compact) {
    return (
      <div className="flex items-center space-x-1.5">
        <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${barGradient} rounded-full transition-all duration-500`}
            style={{ width: `${Math.min(100, Math.max(0, numericScore))}%` }}
          />
        </div>
        <span className={`text-[10px] font-bold ${colorClass.split(" ")[1]}`}>
          {numericScore}%
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 text-left font-sans">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center space-x-1">
          <ShieldCheck size={12} className={colorClass.split(" ")[1]} />
          <span>AI Confidence Meter</span>
        </span>
        <span className={`text-xs font-extrabold ${colorClass.split(" ")[1]}`}>
          {numericScore}%
        </span>
      </div>

      {/* Visual Progress Bar */}
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden relative border border-white/5">
        <div
          className={`h-full bg-gradient-to-r ${barGradient} rounded-full transition-all duration-700 shadow-sm`}
          style={{ width: `${Math.min(100, Math.max(0, numericScore))}%` }}
        />
      </div>

      {/* Status & Recommendation */}
      <div className="flex items-center justify-between text-[10px]">
        <span className={`font-semibold ${colorClass.split(" ")[1]}`}>{statusText}</span>
        {isLow && showRecommendation && (
          <span className="flex items-center space-x-1 text-red-400 bg-red-950/50 border border-red-500/30 px-2 py-0.5 rounded font-bold animate-pulse">
            <AlertTriangle size={10} />
            <span>Human Review Recommended</span>
          </span>
        )}
      </div>
    </div>
  );
}
