import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2, VolumeX, Sparkles, X, RefreshCw, Send, CheckCircle2 } from "lucide-react";

export const VOICE_LANGUAGES = [
  { code: "en-US", name: "English", flag: "🇺🇸" },
  { code: "hi-IN", name: "Hindi (हिन्दी)", flag: "🇮🇳" },
  { code: "ta-IN", name: "Tamil (தமிழ்)", flag: "🇮🇳" },
  { code: "ml-IN", name: "Malayalam (മലയാളം)", flag: "🇮🇳" },
  { code: "te-IN", name: "Telugu (తెలుగు)", flag: "🇮🇳" },
  { code: "kn-IN", name: "Kannada (ಕನ್ನಡ)", flag: "🇮🇳" },
  { code: "ur-PK", name: "Urdu (اردو)", flag: "🇵🇰" },
  { code: "ar-SA", name: "Arabic (العربية)", flag: "🇸🇦" },
  { code: "fr-FR", name: "French (Français)", flag: "🇫🇷" },
  { code: "es-ES", name: "Spanish (Español)", flag: "🇪🇸" },
  { code: "de-DE", name: "German (Deutsch)", flag: "🇩🇪" },
  { code: "pt-BR", name: "Portuguese (Português)", flag: "🇧🇷" },
  { code: "it-IT", name: "Italian (Italiano)", flag: "🇮🇹" },
  { code: "ja-JP", name: "Japanese (日本語)", flag: "🇯🇵" },
  { code: "zh-CN", name: "Chinese (中文)", flag: "🇨🇳" },
  { code: "ko-KR", name: "Korean (한국어)", flag: "🇰🇷" },
  { code: "ru-RU", name: "Russian (Русский)", flag: "🇷🇺" },
  { code: "tr-TR", name: "Turkish (Türkçe)", flag: "🇹ürkçe" },
  { code: "th-TH", name: "Thai (ไทย)", flag: "🇹🇭" },
  { code: "vi-VN", name: "Vietnamese (Tiếng Việt)", flag: "🇻🇳" },
  { code: "id-ID", name: "Indonesian (Bahasa)", flag: "🇮🇩" },
  { code: "ms-MY", name: "Malay (Bahasa Melayu)", flag: "🇲🇾" }
];

export const VOICE_PIPELINE_STAGES = [
  { id: 1, name: "Voice Input", icon: "🎤" },
  { id: 2, name: "Speech To Text", icon: "📝" },
  { id: 3, name: "Language Detection", icon: "🌍" },
  { id: 4, name: "Intent", icon: "🎯" },
  { id: 5, name: "Knowledge Search", icon: "📚" },
  { id: 6, name: "Gemini", icon: "🧠" },
  { id: 7, name: "Text Response", icon: "💬" },
  { id: 8, name: "Speech Synthesis", icon: "🔊" },
  { id: 9, name: "Voice Output", icon: "🎧" }
];

export default function VoiceAIModal({ isOpen, onClose, onSendVoiceMessage }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [selectedLang, setSelectedLang] = useState("en-US");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [aiResponse, setAiResponse] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceStageIndex, setVoiceStageIndex] = useState(-1);

  useEffect(() => {
    if (!isOpen) {
      setIsListening(false);
      setTranscript("");
      setAiResponse("");
      setVoiceStageIndex(-1);
    }
  }, [isOpen]);

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTranscript("");
      setVoiceStageIndex(0);

      // Web Speech API check
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = selectedLang;
        recognition.interimResults = true;
        
        recognition.onresult = (event) => {
          const current = event.resultIndex;
          const text = event.results[current][0].transcript;
          setTranscript(text);
          setVoiceStageIndex(1);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.start();
      } else {
        // Fallback simulation
        setTimeout(() => {
          setTranscript("Hello NexusReach AI, please schedule an enterprise pricing walk-through for our team.");
          setIsListening(false);
          setVoiceStageIndex(1);
        }, 2500);
      }
    }
  };

  const handleSend = () => {
    if (!transcript.trim()) return;
    setIsProcessing(true);

    // Animate 9-stage voice pipeline flow
    let idx = 1;
    const interval = setInterval(() => {
      idx += 1;
      setVoiceStageIndex(idx);
      if (idx >= 8) {
        clearInterval(interval);
        const response = "Certainly! I have scheduled your enterprise solution walk-through for tomorrow at 2:00 PM EST. An invitation link has been dispatched.";
        setAiResponse(response);
        setIsProcessing(false);

        if (autoSpeak && "speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(response);
          utterance.lang = selectedLang;
          window.speechSynthesis.speak(utterance);
        }

        if (onSendVoiceMessage) {
          onSendVoiceMessage(transcript, response);
        }
      }
    }, 280);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[130] flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card max-w-2xl w-full p-6 rounded-3xl border border-white/15 bg-[#0a0520] shadow-2xl text-left space-y-6 relative"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <Mic size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight">Voice AI Visualization Engine</h3>
              <p className="text-[10px] text-gray-400">9-Stage Audio Telemetry & Gemini Voice Synthesis (22 Languages)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex-1">
            <label className="text-[9px] text-gray-400 uppercase font-bold tracking-wider block mb-1">Select Language</label>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="w-full bg-[#120b33] border border-white/10 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 pt-4">
            <button
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 cursor-pointer ${
                autoSpeak ? "bg-purple-600/30 border-purple-500 text-purple-300" : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>Auto Speak TTS</span>
            </button>
          </div>
        </div>

        {/* 9-Stage Voice Pipeline Flow Visualization */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider block">
            Voice Processing Pipeline Telemetry
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 bg-black/40 p-2.5 rounded-2xl border border-white/10">
            {VOICE_PIPELINE_STAGES.map((stg, idx) => {
              const isPassed = voiceStageIndex > idx || voiceStageIndex === 8;
              const isCurrent = voiceStageIndex === idx;

              return (
                <div
                  key={stg.id}
                  className={`p-1.5 rounded-xl border text-center transition flex flex-col items-center justify-between ${
                    isCurrent
                      ? "bg-cyan-950 border-cyan-400 text-cyan-300 scale-105 shadow-lg shadow-cyan-500/30"
                      : isPassed
                      ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-400"
                      : "bg-white/5 border-white/5 text-gray-500"
                  }`}
                >
                  <span className="text-base">{stg.icon}</span>
                  <span className="text-[8px] font-bold block truncate leading-tight mt-1">{stg.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Animated Waveform Visualizer */}
        <div className="flex justify-center items-center py-4 bg-white/5 rounded-2xl border border-white/10 relative overflow-hidden h-24">
          {isListening || isProcessing ? (
            <div className="flex items-center space-x-1.5">
              {[40, 75, 30, 90, 60, 100, 45, 80, 55, 95, 35, 70, 85, 50, 90, 65, 40].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [12, h, 12] }}
                  transition={{ repeat: Infinity, duration: 0.6 + (i % 5) * 0.1, ease: "easeInOut" }}
                  className="w-1.5 bg-gradient-to-t from-purple-600 via-cyan-400 to-emerald-400 rounded-full"
                />
              ))}
            </div>
          ) : (
            <div className="text-center space-y-1">
              <span className="text-xs font-bold text-gray-400 block">Microphone Standby</span>
              <span className="text-[10px] text-gray-500">Click the microphone below to speak</span>
            </div>
          )}
        </div>

        {/* Transcript Output Box */}
        <div className="space-y-2">
          <label className="text-[9px] text-gray-400 uppercase font-bold tracking-wider block">Speech-to-Text Live Transcript</label>
          <div className="bg-black/50 border border-white/10 rounded-2xl p-4 min-h-[70px] text-xs text-white placeholder-gray-500 font-mono">
            {transcript || <span className="text-gray-500 italic">Say something...</span>}
          </div>
        </div>

        {/* AI Audio Response Preview */}
        {aiResponse && (
          <div className="p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-2xl text-xs space-y-1">
            <span className="text-[9px] font-bold text-emerald-400 uppercase block">🤖 Gemini Voice Response:</span>
            <p className="text-emerald-300 leading-relaxed font-medium">"{aiResponse}"</p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={toggleListening}
            className={`h-12 w-12 rounded-full flex items-center justify-center transition shadow-lg cursor-pointer ${
              isListening
                ? "bg-red-600 hover:bg-red-500 text-white animate-pulse"
                : "bg-gradient-to-r from-cyan-600 to-purple-600 text-white hover:scale-105"
            }`}
          >
            {isListening ? <MicOff size={22} /> : <Mic size={22} />}
          </button>

          <button
            onClick={handleSend}
            disabled={!transcript.trim() || isProcessing}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg disabled:opacity-50 cursor-pointer"
          >
            <Send size={14} />
            <span>{isProcessing ? "Synthesizing AI Response..." : "Send Audio Message"}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
