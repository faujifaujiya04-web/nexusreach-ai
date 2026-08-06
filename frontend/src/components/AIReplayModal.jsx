import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, FastForward, CheckCircle2, Cpu, X, Sparkles, Send } from "lucide-react";

const REPLAY_STEPS = [
  { id: 1, name: "Customer sends message", icon: "📩", desc: "Incoming payload received from customer client interface." },
  { id: 2, name: "Platform detected", icon: "🌐", desc: "Detected platform channel (Telegram, Email, WhatsApp, Slack, etc.)." },
  { id: 3, name: "Caspian SDK receives message", icon: "⚙️", desc: "Caspian SDK unifies webhook payload into standardized Message schema." },
  { id: 4, name: "Intent Router analyzes request", icon: "🧠", desc: "Gemini semantic router classifies query intent." },
  { id: 5, name: "Language Detection runs", icon: "🌍", desc: "Detected language: English / Unicode multi-lingual parsing." },
  { id: 6, name: "Sentiment Analysis runs", icon: "😊", desc: "Calculated sentiment score (+0.85 Positive)." },
  { id: 7, name: "Memory Retrieval executes", icon: "💾", desc: "Pulled conversation history context & summaries from DB." },
  { id: 8, name: "RAG Knowledge Search executes", icon: "📚", desc: "Searched vector database for relevant policy documentation." },
  { id: 9, name: "Specialist Gemini Agent generates draft", icon: "🤖", desc: "Selected LLM specialist executes domain logic." },
  { id: 10, name: "Supervisor validates draft", icon: "🛡", desc: "Verified draft against safety & 0% hallucination threshold." },
  { id: 11, name: "Confidence score calculated", icon: "📊", desc: "Calculated overall confidence score: 98.4%." },
  { id: 12, name: "Response sent back through Caspian", icon: "📤", desc: "Dispatched approved reply via Caspian API." },
  { id: 13, name: "Customer receives reply", icon: "✅", desc: "Reply rendered on customer messaging device." }
];

export default function AIReplayModal({ isOpen, onClose, conversation = {} }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // 1, 2, 4

  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let timer;
    if (isPlaying) {
      const delay = 1000 / speed;
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < REPLAY_STEPS.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, delay);
    }
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  if (!isOpen) return null;

  const currentStep = REPLAY_STEPS[currentStepIndex];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[120] flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card max-w-2xl w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-6 relative"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sparkles size={18} className="animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">AI Process Replay Simulator</h3>
              <p className="text-[10px] text-gray-400">Replaying 13-stage AI workflow for Thread #{conversation.id || "8492"}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress Bar & Controls */}
        <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-cyan-400">
              Step {currentStepIndex + 1} of 13: {currentStep.name}
            </span>
            <span className="text-[10px] text-gray-400 font-mono">Speed: {speed}×</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${((currentStepIndex + 1) / 13) * 100}%` }}
            ></div>
          </div>

          {/* Controls */}
          <div className="flex justify-between items-center pt-2">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
              >
                {isPlaying ? <Pause size={12} fill="white" /> : <Play size={12} fill="white" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>

              <button
                onClick={() => {
                  setCurrentStepIndex(0);
                  setIsPlaying(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Restart</span>
              </button>
            </div>

            {/* Speed Toggles */}
            <div className="flex space-x-1">
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                    speed === s ? "bg-cyan-500 text-black" : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Current Active Step Box */}
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-gradient-to-br from-purple-950/30 to-indigo-950/30 border border-purple-500/30 rounded-2xl text-left space-y-2 relative overflow-hidden"
        >
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{currentStep.icon}</span>
            <div>
              <h4 className="text-sm font-bold text-white">{currentStep.name}</h4>
              <p className="text-xs text-gray-300 font-light leading-relaxed mt-0.5">{currentStep.desc}</p>
            </div>
          </div>
        </motion.div>

        {/* 13-Step List Timeline */}
        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-purple-900">
          {REPLAY_STEPS.map((step, idx) => {
            const isPassed = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return (
              <div
                key={step.id}
                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                  isCurrent
                    ? "bg-purple-600/20 border-purple-500 text-white font-bold"
                    : isPassed
                    ? "bg-emerald-950/20 border-emerald-500/20 text-gray-300"
                    : "bg-white/5 border-white/5 text-gray-600 opacity-60"
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <span className="text-sm">{step.icon}</span>
                  <span>{step.id}. {step.name}</span>
                </div>
                {isPassed && <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-right border-t border-white/5 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold transition cursor-pointer"
          >
            Close Replay
          </button>
        </div>
      </motion.div>
    </div>
  );
}
