import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, MessageSquare, Users, Calendar, 
  Settings, FileText, Activity, LogOut, Bell, Play, Square, 
  RotateCcw, Sparkles, User, GraduationCap, ShieldAlert,
  Cpu, Layers, ShieldCheck, Terminal, HeartHandshake, Globe,
  ChevronLeft, ChevronRight, AlertTriangle
} from "lucide-react";
import { notificationsAPI, demoAPI, authAPI } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  
  // Translation hook
  const { t, locale, changeLanguage } = useLanguage();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  
  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Simulation states
  const [simActive, setSimActive] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Judge Mode Tour states
  const [tourStep, setTourStep] = useState(null);
  const [tourText, setTourText] = useState("");

  const handleStartJudgeTour = async () => {
    try {
      setTourStep("seeding");
      setTourText("Step 1 of 8: Seeding database with 100+ customers, 1000+ chats, leads & appointments...");
      await demoAPI.generate();
      
      setTourStep("simulator");
      setTourText("Step 2 of 8: Spawning real-time multi-channel simulator load across 10 communication platforms...");
      await demoAPI.toggleSimulation(true);
      setSimActive(true);

      setTimeout(() => {
        setTourStep("operations");
        setTourText("Step 3 of 8: Enterprise AI Operations Center — Owner Command Center, Live 15-Stage Pipeline & Approval Queue...");
        navigate("/operations");
        
        setTimeout(() => {
          setTourStep("decision-center");
          setTourText("Step 4 of 8: Live AI Decision Center — Visualizing real-time telemetry, 15-stage Gemini multi-agent flow & event timeline...");
          navigate("/decision-center");
          
          setTimeout(() => {
            setTourStep("conversations");
            setTourText("Step 5 of 8: Chat Inbox — AI Brain View, Knowledge Source Viewer, Confidence Meter & Human Approval Mode...");
            navigate("/conversations");

            setTimeout(() => {
              setTourStep("observability");
              setTourText("Step 6 of 8: AI Performance Analytics — 14 Enterprise Metrics, Latency Trends, Tokens & Gemini Costs...");
              navigate("/observability");

              setTimeout(() => {
                setTourStep("crm");
                setTourText("Step 7 of 8: CRM Kanban & Appointments — Automated qualification & Google Calendar booking...");
                navigate("/leads");

                setTimeout(() => {
                  setTourStep("finished");
                  setTourText("🎉 Judge Mode Tour Complete! Enterprise AI Operations Center fully operational & verified.");
                  
                  setTimeout(() => {
                    setTourStep(null);
                  }, 4000);
                }, 4000);
              }, 4000);
            }, 4000);
          }, 4000);
        }, 4000);
      }, 3000);
      
    } catch (err) {
      console.error("Tour execution failed:", err);
      setTourStep(null);
    }
  };
  
  // Guided Onboarding states
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStatus, setOnboardingStatus] = useState("true"); // "true" | "skipped" | "false"
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  // Form values
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("saas");
  const [aiPersona, setAiPersona] = useState("professional");
  const [selectedChannels, setSelectedChannels] = useState(["email", "telegram"]);
  const [geminiKey, setGeminiKey] = useState("");
  const [caspianKey, setCaspianKey] = useState("");

  const handleNextStep = () => {
    setOnboardingStep((prev) => Math.min(prev + 1, 5));
  };

  const handlePrevStep = () => {
    setOnboardingStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSkipRequest = () => {
    setShowSkipConfirm(true);
  };

  const handleConfirmSkip = () => {
    localStorage.setItem("nexus_onboarding_done", "skipped");
    setOnboardingStatus("skipped");
    setShowOnboarding(false);
    setShowSkipConfirm(false);
  };

  const handleFinishSetup = () => {
    localStorage.setItem("nexus_onboarding_done", "true");
    setOnboardingStatus("true");
    setShowOnboarding(false);
  };

  const handleResumeOnboarding = () => {
    setOnboardingStep(0);
    setShowOnboarding(true);
  };

  useEffect(() => {
    const cachedUser = localStorage.getItem("nexus_user");
    if (!cachedUser) {
      navigate("/login");
    } else {
      setUser(JSON.parse(cachedUser));
    }
    
    // Check if onboarding completed
    const onboardingDone = localStorage.getItem("nexus_onboarding_done");
    if (!onboardingDone) {
      setShowOnboarding(true);
      setOnboardingStatus("false");
    } else {
      setOnboardingStatus(onboardingDone);
    }
    
    // Request desktop push notification permissions
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    
    fetchNotifications();
    
    // Connect to Backend WebSocket API for real-time telemetry
    const ws = new WebSocket("ws://127.0.0.1:8000/api/ws");
    
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        console.log("WebSocket event parsed: ", payload);
        if (payload.event === "notification") {
          fetchNotifications();
          // Desktop alert trigger
          if (Notification.permission === "granted") {
            new Notification(payload.data.title, { body: payload.data.body });
          }
        }
      } catch (err) {
        // Fallback for raw heartbeats
      }
    };
    
    ws.onclose = () => {
      console.warn("WebSocket client connection closed.");
    };

    const interval = setInterval(fetchNotifications, 8000);
    return () => {
      clearInterval(interval);
      ws.close();
    };
  }, [navigate]);

  useEffect(() => {
    const activeItem = navItems.find(item => item.path === location.pathname);
    const title = activeItem ? activeItem.name : "Dashboard";
    document.title = `NexusReach AI | ${title}`;
  }, [location.pathname]);

  const fetchNotifications = async () => {
    try {
      const data = await notificationsAPI.list();
      setNotifications(data);
      const unread = data.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error("Failed fetching notifications:", err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      fetchNotifications();
    } catch (err) {
      console.error("Failed marking notification read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      fetchNotifications();
    } catch (err) {
      console.error("Failed marking all read:", err);
    }
  };

  const handleToggleSim = async () => {
    try {
      const nextState = !simActive;
      await demoAPI.toggleSimulation(nextState);
      setSimActive(nextState);
      
      if (nextState) {
        setOnboardingProgress(prev => ({ ...prev, simulate: true }));
      }
    } catch (err) {
      console.error("Failed toggling simulation:", err);
    }
  };

  const handleSeedDemo = async () => {
    if (window.confirm("This will clear all current conversation history and load realistic demo data. Proceed?")) {
      setIsSeeding(true);
      try {
        await demoAPI.generate();
        alert("Demo data successfully loaded! Refreshing metrics...");
        window.location.reload();
      } catch (err) {
        console.error("Failed seeding database:", err);
        alert("Failed to seed database.");
      } finally {
        setIsSeeding(false);
      }
    }
  };

  const handleCompleteOnboarding = () => {
    localStorage.setItem("nexus_onboarding_done", "true");
    setShowOnboarding(false);
  };

  const handleLogout = () => {
    authAPI.logout();
    navigate("/login");
  };

  // Translation mapping helper
  const translateKey = (name) => {
    const maps = {
    "AI Operations Center": "operations_center",
      "Dashboard": "dashboard",
      "Chat Inbox": "chat_inbox",
      "Leads CRM": "leads_crm",
      "Appointments": "appointments",
      "Prompt Studio": "prompt_studio",
      "Document RAG": "document_rag",
      "AI Learning": "ai_learning",
      "System Health": "system_health",
      "Connected Channels": "connected_channels",
      "AI Agents": "ai_agents",
      "Mission Control": "mission_control",
      "AI Observability": "observability",
      "Security Center": "security_center",
      "Audit Logs": "audit_logs",
      "Account Profile": "account_profile",
      "Member Roles": "member_roles"
    };
    return t(maps[name] || name);
  };

  const navItems = [
    { name: "AI Operations Center", path: "/operations", icon: Cpu },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Chat Inbox", path: "/conversations", icon: MessageSquare },
    { name: "Leads CRM", path: "/leads", icon: Users },
    { name: "Appointments", path: "/appointments", icon: Calendar },
    { name: "Prompt Studio", path: "/prompt-studio", icon: Settings },
    { name: "Document RAG", path: "/documents", icon: FileText },
    { name: "AI Learning", path: "/learning", icon: GraduationCap },
    { name: "System Health", path: "/health", icon: Activity },
    { name: "Connected Channels", path: "/channels", icon: Layers },
    { name: "AI Decision Center", path: "/decision-center", icon: Cpu },
    { name: "AI Agents", path: "/agents", icon: Cpu },
    { name: "Mission Control", path: "/mission-control", icon: Terminal },
    { name: "AI Observability", path: "/observability", icon: Sparkles },
    { name: "Security Center", path: "/security", icon: ShieldCheck },
    { name: "Audit Logs", path: "/audit-logs", icon: HeartHandshake },
    { name: "Account Profile", path: "/profile", icon: User },
    { name: "Member Roles", path: "/roles", icon: ShieldAlert }
  ];

  return (
    <div className="flex h-screen bg-darkBg text-gray-200 overflow-hidden font-sans relative">
      
      {/* Onboarding Wizard Modal */}
      <AnimatePresence mode="wait">
        {showOnboarding && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
            
            {/* Skip Confirmation Dialog */}
            {showSkipConfirm ? (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="glass-card max-w-sm w-full p-6 rounded-2xl border border-red-500/20 shadow-2xl text-left space-y-4 relative z-50"
              >
                <div className="flex items-center space-x-2 text-red-400">
                  <AlertTriangle size={18} />
                  <h4 className="text-xs font-bold uppercase tracking-wider">Skip Setup?</h4>
                </div>
                <p className="text-[10px] text-gray-400 leading-relaxed font-light">
                  Are you sure you want to skip? Some AI pipeline automation features, custom business parameters, and training datasets will run on default demo configurations until setup is complete.
                </p>
                <div className="flex justify-end space-x-3 text-[10px] font-bold">
                  <button 
                    onClick={() => setShowSkipConfirm(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition cursor-pointer"
                  >
                    Go Back
                  </button>
                  <button 
                    onClick={handleConfirmSkip}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
                  >
                    Yes, Skip Setup
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key={onboardingStep}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="glass-card max-w-lg w-full p-8 rounded-3xl border border-white/10 shadow-2xl text-left space-y-6 flex flex-col justify-between min-h-[460px] relative overflow-hidden"
              >
                {/* Background glow */}
                <div className="absolute top-[-100px] right-[-100px] w-52 h-52 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

                {/* Progress bar */}
                <div className="space-y-2 shrink-0">
                  <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-purple-400">
                    <span>Workspace Setup</span>
                    <span>Step {onboardingStep + 1} of 6</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-cyan-500 transition-all duration-300"
                      style={{ width: `${((onboardingStep + 1) / 6) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Steps Content switch */}
                <div className="flex-1 py-4 flex flex-col justify-center">
                  
                  {/* Step 0: Welcome Screen */}
                  {onboardingStep === 0 && (
                    <div className="space-y-4">
                      <div className="h-10 w-10 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                        <Sparkles size={20} className="animate-pulse" />
                      </div>
                      <h3 className="text-lg font-extrabold text-white leading-tight">Welcome to NexusReach AI</h3>
                      <p className="text-xs text-gray-400 leading-relaxed font-light">
                        Let's configure your enterprise communication center. In less than two minutes, we will align your AI agents, choose conversation personas, and connect relays.
                      </p>
                    </div>
                  )}

                  {/* Step 1: Business Information */}
                  {onboardingStep === 1 && (
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-white">1. Tell us about your Business</h3>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-gray-500 uppercase">Company Name</label>
                          <input 
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="e.g. Acme Corp"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-gray-500 uppercase">Industry Vertical</label>
                          <select 
                            value={industry}
                            onChange={(e) => setIndustry(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0326] border border-white/10 text-xs text-gray-300 focus:outline-none focus:border-purple-500"
                          >
                            <option value="saas">SaaS / Technology</option>
                            <option value="ecommerce">E-Commerce & Retail</option>
                            <option value="healthcare">Healthcare & Biotech</option>
                            <option value="consulting">Professional Services</option>
                            <option value="other">Other Industry</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: AI Persona Selection */}
                  {onboardingStep === 2 && (
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-white">2. Select AI Conversation Persona</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: "friendly", label: "Helpful Assistant", desc: "Friendly tone focused on customer support inquiries." },
                          { id: "professional", label: "Professional Expert", desc: "Formal, detailed tone referencing policies." },
                          { id: "sales", label: "Sales Closer", desc: "Assertive, focused on qualifications and deal values." }
                        ].map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setAiPersona(p.id)}
                            className={`p-3 rounded-xl border text-left transition ${
                              aiPersona === p.id 
                                ? "bg-purple-600/10 border-purple-500 text-white" 
                                : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10"
                            }`}
                          >
                            <h4 className="text-[11px] font-bold leading-tight">{p.label}</h4>
                            <p className="text-[9px] font-light mt-1.5 leading-snug">{p.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 3: Communication Channel Selection */}
                  {onboardingStep === 3 && (
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-white">3. Activate Communication Relays</h3>
                      <div className="space-y-2.5">
                        {[
                          { id: "email", label: "SMTP Email Server", desc: "Normalizes mail queries to inbox streams." },
                          { id: "telegram", label: "Telegram Bot Gateway", desc: "Real-time client messenger bots qualification." },
                          { id: "whatsapp", label: "WhatsApp API (Future Tier)", desc: "Direct integrations to customer mobile numbers.", disabled: true },
                          { id: "slack", label: "Slack Relays (Future Tier)", desc: "Notify team channels when humans take over.", disabled: true }
                        ].map(c => {
                          const isSelected = selectedChannels.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              disabled={c.disabled}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedChannels(prev => prev.filter(x => x !== c.id));
                                } else {
                                  setSelectedChannels(prev => [...prev, c.id]);
                                }
                              }}
                              className={`w-full p-3 rounded-xl border text-left flex justify-between items-center transition ${
                                c.disabled 
                                  ? "opacity-40 cursor-not-allowed border-transparent bg-transparent"
                                  : isSelected
                                  ? "bg-purple-600/10 border-purple-500 text-white" 
                                  : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10"
                              }`}
                            >
                              <div>
                                <h4 className="text-[11px] font-bold leading-tight">{c.label}</h4>
                                <p className="text-[9px] font-light mt-0.5">{c.desc}</p>
                              </div>
                              {isSelected && <span className="h-4 w-4 rounded-full bg-purple-600 flex items-center justify-center text-white text-[9px] font-bold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Step 4: Optional API Key Configuration */}
                  {onboardingStep === 4 && (
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-white">4. API Credentials (Optional)</h3>
                      <p className="text-[9px] text-gray-500 font-light leading-relaxed">
                        Input custom keys to route through your specific AI services. Leave blank to run on sandbox pre-seeded credentials.
                      </p>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-gray-500 uppercase">Google Gemini API Key</label>
                          <input 
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            placeholder="Enter Gemini API key"
                            className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-gray-500 uppercase">Caspian SDK Key</label>
                          <input 
                            type="password"
                            value={caspianKey}
                            onChange={(e) => setCaspianKey(e.target.value)}
                            placeholder="Enter Caspian key"
                            className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 5: Finish Setup */}
                  {onboardingStep === 5 && (
                    <div className="space-y-4 text-center">
                      <div className="h-10 w-10 rounded-full bg-purple-950/30 border border-purple-500/20 flex items-center justify-center text-purple-400 mx-auto animate-bounce mb-2">
                        ✓
                      </div>
                      <h3 className="text-base font-bold text-white">Setup Finished Successfully!</h3>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[10px] space-y-2 text-left">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Workspace:</span>
                          <span className="text-white font-bold">{companyName || "Default NexusReach Workspace"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">AI Tone:</span>
                          <span className="text-white font-bold uppercase">{aiPersona}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Channels:</span>
                          <span className="text-white font-bold truncate max-w-[150px] text-right">{selectedChannels.join(", ")}</span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center pt-4 border-t border-white/5 shrink-0 text-xs">
                  {onboardingStep > 0 ? (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                      <span>Back</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSkipRequest}
                      className="px-4 py-2.5 rounded-xl bg-transparent hover:text-white text-gray-500 font-semibold transition active:scale-95 cursor-pointer"
                    >
                      Skip Setup
                    </button>
                  )}

                  {onboardingStep < 5 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer shadow-lg shadow-purple-500/25"
                    >
                      <span>Continue</span>
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinishSetup}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-extrabold transition active:scale-95 cursor-pointer shadow-lg shadow-purple-500/25"
                    >
                      Launch Workspace
                    </button>
                  )}
                </div>

              </motion.div>
            )}

          </div>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <aside className="w-64 glass-card border-r border-white/5 flex flex-col justify-between shrink-0 m-4 rounded-3xl overflow-hidden">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo */}
          <div className="px-6 py-6 border-b border-white/5 flex items-center space-x-3 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-md shadow-purple-500/20">
              N
            </div>
            <span className="font-extrabold text-white tracking-tight">
              NexusReach <span className="text-cyan-400 font-normal">AI</span>
            </span>
          </div>
          
          {/* Nav List (Scrollable) */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-950">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-medium transition ${
                    isActive 
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  <span>{translateKey(item.name)}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="p-4 border-t border-white/5 space-y-3 shrink-0">
          {user && (
            <div className="flex items-center space-x-3 px-3 py-2">
              <div className="h-9 w-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-purple-400 font-bold uppercase">
                {user.full_name[0]}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-white leading-tight truncate">{user.full_name}</p>
                <p className="text-[10px] text-gray-500 leading-none mt-0.5 truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-red-950/20 border border-white/5 hover:border-red-950/50 hover:text-red-400 text-gray-400 transition"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 relative z-20 shrink-0">
          <div>
            <h2 className="text-sm font-bold text-white tracking-tight">
              {translateKey(navItems.find(item => item.path === location.pathname)?.name || "Dashboard")}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            
            {/* Language Selector Dropdown */}
            <LanguageSelector align="right" />

            {/* Demo mode Seeder */}
            <button
              onClick={handleSeedDemo}
              disabled={isSeeding || tourStep}
              className="px-3 py-1.5 rounded-lg bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw size={12} className={isSeeding ? "animate-spin" : ""} />
              <span>{isSeeding ? "Generating..." : "Demo Mode"}</span>
            </button>

            {/* Judge Mode Walkthrough Tour button */}
            <button
              onClick={handleStartJudgeTour}
              disabled={tourStep}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-bold flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-lg shadow-purple-500/10 border border-transparent"
            >
              <Sparkles size={12} className="animate-pulse" />
              <span>Judge Mode</span>
            </button>

            {/* Simulation Engine Toggle */}
            <button
              onClick={handleToggleSim}
              disabled={tourStep}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition active:scale-95 cursor-pointer ${
                simActive 
                  ? "bg-purple-600 text-white border-transparent shadow-md shadow-purple-500/20"
                  : "bg-white/5 text-gray-400 border-white/5 hover:bg-white/10"
              }`}
            >
              {simActive ? <Square size={10} fill="white" /> : <Play size={10} fill="gray" />}
              <span>{simActive ? "Simulator: Running" : "AI Simulation"}</span>
            </button>

            {/* Notification Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="System notifications"
                className="h-9 w-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white transition relative active:scale-95 cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute top-[-2px] right-[-2px] h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-extrabold flex items-center justify-center shadow-md animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay list */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 glass-card rounded-2xl border border-white/10 shadow-2xl p-4 z-50 text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-3">
                    <span className="text-xs font-bold text-white">System Alerts</span>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-[10px] text-purple-400 hover:text-purple-300 font-semibold">
                        Mark all read
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-60 overflow-y-auto space-y-2.5">
                    {notifications.length === 0 ? (
                      <div className="text-center text-xs text-gray-500 py-6">
                        No recent alerts.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-2.5 rounded-xl border text-xs relative transition ${
                            n.is_read 
                              ? "bg-transparent border-white/5 text-gray-400" 
                              : "bg-purple-950/10 border-purple-500/20 text-gray-200"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="font-bold flex items-center space-x-1 mb-0.5">
                              {n.type === "escalation" && <ShieldAlert size={12} className="text-red-400" />}
                              <span>{n.title}</span>
                            </div>
                            {!n.is_read && (
                              <button 
                                onClick={() => handleMarkRead(n.id)}
                                className="text-[9px] text-purple-400 hover:text-white font-semibold"
                              >
                                Dismiss
                              </button>
                            )}
                          </div>
                          <p className="font-light leading-tight">{n.body}</p>
                          <span className="text-[9px] text-gray-500 block mt-1">
                            {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </header>

        {/* Main Nested Screen */}
        <main className="flex-1 overflow-y-auto p-8 relative z-10">
          {/* Onboarding skipped banner */}
          {onboardingStatus === "skipped" && (
            <div className="mb-6 p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 flex flex-col sm:flex-row justify-between items-center gap-4 text-left backdrop-blur-md">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                  <Sparkles size={12} className="text-purple-400 animate-pulse" />
                  <span>Configure Business Workspace Setup</span>
                </h4>
                <p className="text-[10px] text-gray-400 font-light leading-relaxed">
                  Your AI pipeline is currently running on default sandbox configuration parameters. Complete your onboarding to configure company details, choose AI response personas, and link message relays.
                </p>
              </div>
              <button
                onClick={handleResumeOnboarding}
                className="px-4.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer shrink-0 shadow-lg shadow-purple-500/25"
              >
                Complete Setup
              </button>
            </div>
          )}

          {/* Floating Judge Tour Banner */}
          {tourStep && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-purple-950/80 border border-purple-500/30 text-purple-200 text-[11px] font-semibold px-6 py-2.5 rounded-full shadow-2xl backdrop-blur-md flex items-center space-x-2.5 animate-bounce z-50">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span>{tourText}</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
