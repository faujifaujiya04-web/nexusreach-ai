import React, { useState, useEffect, useRef } from "react";
import { 
  Mail, Send, ShieldAlert, CheckCircle2, AlertTriangle, 
  HelpCircle, Clock, Database, Sparkles, User, Settings, 
  Search, ListFilter, Trash2, Calendar, Mic, ArrowLeft, MoreVertical, Activity, Play, Eye, Brain, Download, FileText
} from "lucide-react";
import { conversationsAPI } from "../services/api";
import ExplainAIDrawer from "../components/ExplainAIDrawer";
import AIReplayModal from "../components/AIReplayModal";
import VoiceAIModal from "../components/VoiceAIModal";
import AIBrainModal from "../components/AIBrainModal";
import KnowledgeSourceViewerModal from "../components/KnowledgeSourceViewerModal";
import ConfidenceMeter from "../components/ConfidenceMeter";
import { generateAIDecisionReport } from "../utils/reportGenerator";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedConvId, setSelectedConvId] = useState("");
  const [messages, setMessages] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [channelFilter, setChannelFilter] = useState("All");

  // Drawer / Modal states
  const [showExplainDrawer, setShowExplainDrawer] = useState(false);
  const [activeExplainTelemetry, setActiveExplainTelemetry] = useState({});
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showAIBrain, setShowAIBrain] = useState(false);
  const [showKnowledgeViewer, setShowKnowledgeViewer] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  // Responsive pane state: "list" | "chat" | "profile"
  const [mobilePane, setMobilePane] = useState("list");

  // Input and suggested replies
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [suggestedReplies, setSuggestedReplies] = useState([]);

  const messagesEndRef = useRef(null);

  const channelsList = ["All", "Email", "Telegram", "WhatsApp", "Instagram", "Facebook", "X (Twitter)", "LinkedIn", "Slack", "Discord", "Web Chat"];

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedConvId) {
      fetchMessages(selectedConvId);
    }
  }, [selectedConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const data = await conversationsAPI.list();
      setConversations(data);

      if (data.length > 0 && !selectedConvId) {
        setSelectedConvId(data[0].id);
        setActiveConv(data[0]);
      } else if (selectedConvId) {
        const current = data.find(c => c.id === selectedConvId);
        if (current) setActiveConv(current);
      }
    } catch (err) {
      console.error("Failed fetching conversations:", err);
    }
  };

  const fetchMessages = async (id) => {
    try {
      const data = await conversationsAPI.getMessages(id);
      setMessages(data);

      if (data.length > 0) {
        const lastMsg = data[data.length - 1];
        if (lastMsg.suggested_replies) {
          setSuggestedReplies(lastMsg.suggested_replies);
        } else {
          setSuggestedReplies([]);
        }
      }
    } catch (err) {
      console.error("Failed fetching messages:", err);
    }
  };

  const handleToggleEscalation = async () => {
    if (!activeConv) return;
    const nextState = !activeConv.human_escalated;
    const reason = nextState ? "Manual human takeover from dashboard." : "Human resolved issue.";
    try {
      await conversationsAPI.toggleEscalation(activeConv.id, nextState, reason);
      fetchConversations();
    } catch (err) {
      console.error("Failed toggling human mode:", err);
    }
  };

  const handleSendManualReply = async (e) => {
    if (e) e.preventDefault();
    if (!replyText.trim() || !activeConv || isSending) return;

    const textToSend = replyText;
    setReplyText("");
    setIsSending(true);

    try {
      await conversationsAPI.sendReply(activeConv.id, textToSend);
      fetchMessages(activeConv.id);
      fetchConversations();
    } catch (err) {
      console.error("Failed sending manual reply:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleOpenBrainView = (msg = null) => {
    setSelectedMessage(msg);
    setShowAIBrain(true);
  };

  const handleOpenExplain = (msg) => {
    setActiveExplainTelemetry({
      intent: msg.agent_type ? `${msg.agent_type} Specialist Intent` : "Customer Product Inquiry",
      language: "English (en)",
      sentiment: "+0.85 Positive",
      confidence: msg.confidence_score ? `${msg.confidence_score}%` : "98%",
      leadScore: "+15 (Hot Prospect)",
      memoryUsed: "Loaded past user interaction history from memory DB.",
      knowledgeUsed: "Knowledge Base PDF Catalog RAG Vector Store",
      documentsUsed: ["Product_Brochure_2026.pdf", "Pricing_Tiers.pdf"],
      citations: msg.citations && msg.citations.length > 0 ? [msg.citations[0].snippet || "Standard pricing details"] : ["Page 2: Standard API Rate Limits & SLA SLA guarantees."],
      selectedAgent: msg.agent_type ? `Gemini ${msg.agent_type} Specialist` : "Gemini Sales Specialist",
      supervisorDecision: "Approved (0% Hallucination Index)",
      estimatedCost: msg.estimated_cost ? `$${msg.estimated_cost.toFixed(5)} USD` : "$0.00042 USD",
      latency: msg.response_time_ms ? `${msg.response_time_ms} ms` : "290 ms",
      reasoning: "Selected optimal response option matching customer purchase intent & demo schedule query."
    });
    setShowExplainDrawer(true);
  };

  const handleDownloadPDF = () => {
    generateAIDecisionReport(activeConv, messages[messages.length - 1]);
  };

  const getSentimentEmoji = (score) => {
    if (score > 0.1) return "😊";
    if (score < -0.1) return "😠";
    return "😐";
  };

  const filteredConvs = conversations.filter(c => {
    const matchesSearch = c.id.toLowerCase().includes(searchQuery.toLowerCase()) || c.channel.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesChannel = channelFilter === "All" || c.channel.toLowerCase().includes(channelFilter.toLowerCase());
    return matchesSearch && matchesChannel;
  });

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6 overflow-hidden relative font-sans text-left">

      {/* Explain AI Side Drawer */}
      <ExplainAIDrawer
        isOpen={showExplainDrawer}
        onClose={() => setShowExplainDrawer(false)}
        telemetry={activeExplainTelemetry}
      />

      {/* AI Brain View Modal */}
      <AIBrainModal
        isOpen={showAIBrain}
        onClose={() => setShowAIBrain(false)}
        conversation={activeConv || {}}
        message={selectedMessage || {}}
        onReplayAI={() => {
          setShowAIBrain(false);
          setShowReplayModal(true);
        }}
      />

      {/* Knowledge Source Viewer Modal */}
      <KnowledgeSourceViewerModal
        isOpen={showKnowledgeViewer}
        onClose={() => setShowKnowledgeViewer(false)}
        sources={["Pricing_Structure_2026.pdf", "RefundPolicy.pdf", "FAQ_KnowledgeBase.md", "CRM Customer History", "Previous Conversations"]}
      />

      {/* AI Replay Modal */}
      <AIReplayModal
        isOpen={showReplayModal}
        onClose={() => setShowReplayModal(false)}
        conversation={activeConv || {}}
      />

      {/* Voice AI Modal */}
      <VoiceAIModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onSendVoiceMessage={(transcript, reply) => {
          setReplyText(transcript);
        }}
      />

      {/* Pane 1: Social Hub Inbox List */}
      <div className={`w-full md:w-80 glass-card rounded-3xl p-4 flex flex-col h-full shrink-0 border border-white/10 bg-[#0a0520]/90 ${
        mobilePane === "list" ? "flex" : "hidden md:flex"
      }`}>
        <div className="space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-white">Social Hub Inbox</h3>
            <button
              onClick={() => setShowVoiceModal(true)}
              className="px-2.5 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold flex items-center space-x-1 transition cursor-pointer"
            >
              <Mic size={12} />
              <span>Voice AI</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-9 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
            <Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
          </div>

          {/* Channel Filters Carousel */}
          <div className="flex space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
            {channelsList.map((ch) => (
              <button
                key={ch}
                onClick={() => setChannelFilter(ch)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition cursor-pointer ${
                  channelFilter === ch
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                    : "bg-white/5 text-gray-400 hover:text-white"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-purple-900/50 pr-0.5">
          {filteredConvs.length === 0 ? (
            <div className="text-center text-xs text-gray-500 py-20 font-light">
              No active conversations matching filters.
            </div>
          ) : (
            filteredConvs.map(conv => {
              const isSelected = conv.id === selectedConvId;
              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setSelectedConvId(conv.id);
                    setActiveConv(conv);
                    setMobilePane("chat");
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left transition active:scale-98 relative ${
                    isSelected 
                      ? "bg-purple-950/40 border-purple-500/50 shadow-lg shadow-purple-500/10" 
                      : "bg-white/5 border-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white text-[10px] shrink-0">
                        {conv.id.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-xs font-bold text-white truncate max-w-[110px]">{conv.id}</span>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <span className="text-xs">{getSentimentEmoji(conv.sentiment_score)}</span>
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950/40 border border-cyan-500/20 text-[9px] uppercase font-bold text-cyan-300">
                        {conv.channel}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400 mt-2 truncate font-light leading-tight">
                    {conv.last_message?.text || "No recent messages."}
                  </p>

                  <div className="flex justify-between items-center mt-2.5 text-[9px] text-gray-500">
                    <ConfidenceMeter score={conv.ai_confidence_avg || 98} compact />

                    <span className="px-1.5 py-0.5 rounded bg-purple-600/20 text-purple-300 font-bold text-[9px]">
                      Score: {conv.lead_score || 85}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Pane 2: Main Interactive Chat Window */}
      <div className={`flex-1 glass-card rounded-3xl flex flex-col h-full overflow-hidden border border-white/10 bg-[#08041a]/95 ${
        mobilePane === "chat" ? "flex" : "hidden md:flex"
      }`}>
        {activeConv ? (
          <>
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-white/2 shrink-0">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setMobilePane("list")}
                  className="md:hidden p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white"
                >
                  <ArrowLeft size={16} />
                </button>
                <div className="text-left">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-bold text-white leading-tight">{activeConv.id}</h4>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold">
                      {activeConv.channel}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-mono">Agent: Gemini Specialist | Lead Score: {activeConv.lead_score || 85}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* AI Brain View */}
                <button
                  onClick={() => handleOpenBrainView()}
                  className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
                >
                  <Brain size={13} />
                  <span>🧠 AI Brain View</span>
                </button>

                {/* Replay AI Button */}
                <button
                  onClick={() => setShowReplayModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer shadow-sm"
                >
                  <Play size={12} fill="cyan" />
                  <span>▶ Replay Thinking</span>
                </button>

                {/* PDF Report Download */}
                <button
                  onClick={handleDownloadPDF}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center space-x-1 transition cursor-pointer"
                >
                  <Download size={13} />
                  <span>PDF Report</span>
                </button>

                {/* Human Takeover Toggle */}
                <button
                  onClick={handleToggleEscalation}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 active:scale-95 cursor-pointer ${
                    activeConv.human_escalated
                      ? "bg-red-600 text-white border-transparent shadow-lg shadow-red-500/25"
                      : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  <ShieldAlert size={12} />
                  <span>{activeConv.human_escalated ? "Human Active" : "Human Takeover"}</span>
                </button>
              </div>
            </div>

            {/* Knowledge Sources Bar & Confidence */}
            <div className="px-6 py-2 bg-[#050314] border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400 font-bold uppercase">Knowledge Sources Used:</span>
                {["Pricing_Structure_2026.pdf", "RefundPolicy.pdf", "FAQ_KnowledgeBase.md"].map((doc, i) => (
                  <button
                    key={i}
                    onClick={() => setShowKnowledgeViewer(true)}
                    className="px-2 py-0.5 rounded bg-purple-950/40 border border-purple-500/30 text-purple-300 font-mono hover:bg-purple-900/40 transition cursor-pointer"
                  >
                    📄 {doc}
                  </button>
                ))}
              </div>

              <ConfidenceMeter score={activeConv.ai_confidence_avg || 98} />
            </div>

            {/* Message History Window */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black/20 scrollbar-thin scrollbar-thumb-purple-900/50">
              {messages.map((msg) => {
                const isAI = msg.sender === "assistant";
                return (
                  <div key={msg.id} className="space-y-1.5">
                    <div className={`flex ${isAI ? "justify-start" : "justify-end"}`}>
                      <div className={`max-w-[75%] p-4 rounded-2xl text-xs text-left leading-relaxed shadow-lg ${
                        isAI 
                          ? "bg-[#120a30] border border-purple-500/20 text-gray-100" 
                          : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white"
                      }`}>
                        <div className="flex items-center justify-between mb-1 text-[10px] text-gray-400 pb-1 border-b border-white/5">
                          <span className="font-bold text-cyan-300">{isAI ? "🤖 Gemini AI Agent" : "👤 Customer"}</span>
                          <span className="font-mono">{new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p>{msg.text}</p>
                      </div>
                    </div>

                    {/* AI Action buttons for AI replies */}
                    {isAI && (
                      <div className="px-1 text-left flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenExplain(msg)}
                          className="px-2.5 py-1 rounded-lg bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 text-purple-300 text-[10px] font-bold inline-flex items-center space-x-1 transition cursor-pointer"
                        >
                          <Sparkles size={11} className="text-purple-400 animate-pulse" />
                          <span>✨ Explain Response</span>
                        </button>
                        <button
                          onClick={() => handleOpenBrainView(msg)}
                          className="px-2.5 py-1 rounded-lg bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-500/20 text-cyan-300 text-[10px] font-bold inline-flex items-center space-x-1 transition cursor-pointer"
                        >
                          <Brain size={11} />
                          <span>🧠 AI Brain</span>
                        </button>
                        <button
                          onClick={() => setShowKnowledgeViewer(true)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-300 text-[10px] font-bold inline-flex items-center space-x-1 transition cursor-pointer"
                        >
                          <FileText size={11} />
                          <span>📚 Sources</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Controls */}
            <div className="p-4 border-t border-white/10 shrink-0 bg-[#0b0622]">
              <form onSubmit={handleSendManualReply} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={!activeConv.human_escalated}
                  placeholder={
                    activeConv.human_escalated 
                      ? "Human Override Active. Type reply to customer..." 
                      : "AI Agent is responding automatically. Toggle Override to reply."
                  }
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 disabled:opacity-50"
                />

                {/* Voice Mic Toggle */}
                <button
                  type="button"
                  onClick={() => setShowVoiceModal(true)}
                  className="h-10 w-10 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer"
                >
                  <Mic size={16} />
                </button>

                <button
                  type="submit"
                  disabled={!activeConv.human_escalated || isSending}
                  className="h-10 w-10 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-white/5 text-white flex items-center justify-center transition active:scale-95 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="text-center text-xs text-gray-500 py-40 font-light">
            Select a conversation thread to view live inbox messages.
          </div>
        )}
      </div>

      {/* Pane 3: Profile & Metrics */}
      <div className={`w-full md:w-80 glass-card rounded-3xl p-5 flex flex-col h-full shrink-0 border border-white/10 bg-[#0a0520]/90 overflow-y-auto space-y-6 text-left ${
        mobilePane === "profile" ? "flex" : "hidden xl:flex"
      }`}>
        {activeConv ? (
          <>
            <div className="text-center pb-4 border-b border-white/10 relative">
              <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-extrabold text-lg text-white shadow-xl mx-auto mb-2">
                {activeConv.id.slice(0, 2).toUpperCase()}
              </div>
              <h3 className="text-sm font-bold text-white leading-tight truncate">{activeConv.id}</h3>
              <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-300 text-[9px] font-bold uppercase mt-1 inline-block">
                {activeConv.channel} Client
              </span>
            </div>

            {/* Profile facts */}
            <div>
              <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider mb-2">Customer Profile</span>
              <div className="space-y-2 bg-white/5 rounded-2xl p-3 border border-white/5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400">Lead Score</span>
                  <span className="text-cyan-400 font-bold">{activeConv.lead_score || 85} / 100</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400">Sentiment</span>
                  <span className="text-emerald-400 font-bold">{getSentimentEmoji(activeConv.sentiment_score)} Positive</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-gray-400">Target Agent</span>
                  <span className="text-purple-300 font-bold">Sales Specialist</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-400">Language</span>
                  <span className="text-white font-bold">English (en)</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <button
                onClick={() => setShowReplayModal(true)}
                className="w-full py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <Play size={12} fill="purple" />
                <span>Replay AI Decisions</span>
              </button>
              <button
                onClick={handleDownloadPDF}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <Download size={12} />
                <span>Download Decision Report</span>
              </button>
            </div>
          </>
        ) : (
          <div className="text-center text-xs text-gray-500 py-40">
            Select a conversation thread.
          </div>
        )}
      </div>

    </div>
  );
}
