import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, ShieldCheck, Mail, Send, Cpu, 
  Database, Award, Activity, Layers, CheckCircle, 
  MessageSquare, Sliders, Play, Smartphone, Laptop, Globe,
  Linkedin, Github
} from "lucide-react";
import ThreeGlobe from "../components/ThreeGlobe";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";

export default function LandingPage() {
  const navigate = useNavigate();
  const { locale, t } = useLanguage();
  const [selectedWorkflowStep, setSelectedWorkflowStep] = useState(0);

  React.useEffect(() => {
    document.title = "NexusReach AI - Multi-Agent CRM Control Center";
  }, []);

  const workflowSteps = [
    { title: t("wf_step1_title"), desc: t("wf_step1_desc"), detail: t("wf_step1_detail"), actor: "Customer" },
    { title: t("wf_step2_title"), desc: t("wf_step2_desc"), detail: t("wf_step2_detail"), actor: "Caspian SDK" },
    { title: t("wf_step3_title"), desc: t("wf_step3_desc"), detail: t("wf_step3_detail"), actor: "Gemini Router" },
    { title: t("wf_step4_title"), desc: t("wf_step4_desc"), detail: t("wf_step4_detail"), actor: "Knowledge Base" },
    { title: t("wf_step5_title"), desc: t("wf_step5_desc"), detail: t("wf_step5_detail"), actor: "Specialist Agent" },
    { title: t("wf_step6_title"), desc: t("wf_step6_desc"), detail: t("wf_step6_detail"), actor: "Supervisor" },
    { title: t("wf_step7_title"), desc: t("wf_step7_desc"), detail: t("wf_step7_detail"), actor: "Caspian Dispatch" }
  ];

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 selection:bg-purple-600 font-sans relative overflow-x-hidden">
      
      {/* Decorative Cyber Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0"></div>
      
      {/* Aurora Lights */}
      <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-300px] left-[10%] w-[800px] h-[800px] bg-purple-600/5 rounded-full blur-[160px] animate-pulse-slow"></div>
        <div className="absolute top-[-200px] right-[10%] w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[140px]"></div>
      </div>

      {/* Top Header Nav */}
      <nav className="relative z-20 max-w-7xl mx-auto px-6 py-5 flex justify-between items-center border-b border-white/5 backdrop-blur-md bg-darkBg/10">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20">
            N
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            NexusReach <span className="text-cyan-400 font-normal">AI</span>
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-8 text-sm text-gray-400 font-medium">
          <button 
            onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })} 
            className="hover:text-white transition cursor-pointer bg-transparent border-none outline-none"
          >
            {t("features")}
          </button>
          <button 
            onClick={() => document.getElementById("workflow")?.scrollIntoView({ behavior: "smooth" })} 
            className="hover:text-white transition cursor-pointer bg-transparent border-none outline-none"
          >
            {t("workflow")}
          </button>
          <Link to="/pricing" className="hover:text-white transition">{t("pricing")}</Link>
          <Link to="/about" className="hover:text-white transition">{t("about")}</Link>
          <Link to="/contact" className="hover:text-white transition">{t("contact")}</Link>
        </div>
        <div className="flex items-center space-x-3">
          {/* Animated & Accessible Language Selector Dropdown */}
          <LanguageSelector align="right" />

          <button 
            onClick={() => navigate("/login")} 
            className="px-4 py-2 text-xs font-bold rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition active:scale-95 flex items-center space-x-1.5 cursor-pointer shrink-0"
          >
            <span>🚀 Launch Dashboard</span>
          </button>

          <button 
            onClick={() => navigate("/register")} 
            className="px-4.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white transition shadow-lg shadow-purple-500/25 active:scale-95 flex items-center space-x-1.5 cursor-pointer shrink-0"
          >
            <span>✨ Create Free Workspace</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </nav>

      {/* Hero Section with 3D Globe */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-20 flex flex-col lg:flex-row items-center gap-12 text-left">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:w-1/2 space-y-6"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-bold uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-pulse"></span>
            <span>{t("pwa_ready")}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            {t("hero_title_1")} <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
              {t("hero_title_2")}
            </span>
          </h1>
          
          <p className="text-sm sm:text-base text-gray-400 font-light leading-relaxed max-w-xl">
            {t("hero_subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/25 active:scale-95 transition group cursor-pointer magnetic-lift"
            >
              <span>✨ Create Free Workspace</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition" />
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition text-center cursor-pointer magnetic-lift flex items-center justify-center space-x-2"
            >
              <span>🚀 Launch Dashboard</span>
            </button>
          </div>
        </motion.div>

        {/* 3D Earth Globe container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="lg:w-1/2 w-full h-[380px] lg:h-[450px] relative flex items-center justify-center rounded-3xl border border-white/5 bg-gradient-to-br from-white/1 to-white/0 backdrop-blur-3xl overflow-hidden shadow-2xl"
        >
          <ThreeGlobe />
        </motion.div>
      </header>

      {/* Interactive Message Workflow Progress animation */}
      <section id="workflow" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/5 text-center">
        <div className="mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t("workflow_title")}</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto font-light">
            {t("workflow_subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-5xl mx-auto">
          {/* Left: Step selection list */}
          <div className="space-y-2 lg:col-span-1">
            {workflowSteps.map((step, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedWorkflowStep(idx)}
                className={`w-full p-4 rounded-xl border text-left flex items-center space-x-4 transition active:scale-98 ${
                  selectedWorkflowStep === idx 
                    ? "bg-purple-950/20 border-purple-500/30 text-white" 
                    : "bg-transparent border-transparent hover:bg-white/5 text-gray-400"
                }`}
              >
                <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  selectedWorkflowStep === idx ? "bg-purple-600 text-white" : "bg-white/5 text-gray-500"
                }`}>
                  {idx + 1}
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-bold leading-tight truncate">{step.title}</h4>
                  <p className="text-[10px] text-gray-500 truncate leading-none mt-0.5">{step.actor}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Right: Step card detail with Framer Motion transitions */}
          <div className="lg:col-span-2 h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedWorkflowStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="glass-card p-8 rounded-2xl border border-white/10 text-left h-full flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/10">
                      Step {selectedWorkflowStep + 1} of 7
                    </span>
                    <span className="text-xs text-gray-500 font-semibold uppercase">{workflowSteps[selectedWorkflowStep].actor}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white leading-tight">{workflowSteps[selectedWorkflowStep].title}</h3>
                  <p className="text-xs text-gray-300 font-light leading-relaxed">{workflowSteps[selectedWorkflowStep].desc}</p>
                  <p className="text-xs text-gray-500 font-light leading-relaxed border-t border-white/5 pt-4">
                    {workflowSteps[selectedWorkflowStep].detail}
                  </p>
                </div>

                {/* Animated graphic representation */}
                <div className="mt-8 h-2.5 w-full bg-white/5 rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-600 to-cyan-500 transition-all duration-500"
                    style={{ width: `${((selectedWorkflowStep + 1) / 7) * 100}%` }}
                  ></div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Feature cards Grid */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t("features_title")}</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto font-light">
            {t("features_subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: t("feat_1_title"), desc: t("feat_1_desc"), icon: Sliders },
            { title: t("feat_2_title"), desc: t("feat_2_desc"), icon: ShieldCheck },
            { title: t("feat_3_title"), desc: t("feat_3_desc"), icon: Layers }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass-card p-8 rounded-2xl text-left hover-lift glass-reflection">
                <div className="h-10 w-10 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                  <Icon size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed font-light">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-500">
        <div className="mb-4 sm:mb-0 flex items-center space-x-2">
          <div className="h-5 w-5 rounded bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-[10px] text-white">N</div>
          <span className="font-bold text-gray-400">NexusReach AI</span>
        </div>
        <div className="flex space-x-4 mb-4 sm:mb-0 items-center">
          <Link to="/about" className="hover:text-white transition">{t("about")}</Link>
          <Link to="/contact" className="hover:text-white transition">{t("contact")}</Link>
          <Link to="/pricing" className="hover:text-white transition">{t("pricing")}</Link>
          <span className="text-gray-800">|</span>
          <a 
            href="mailto:faujifaujiya04@gmail.com" 
            className="text-gray-500 hover:text-purple-400 transition-colors p-1"
            title="Email"
          >
            <Mail size={12} />
          </a>
          <a 
            href="https://github.com/faujifaujiya04-web" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-gray-500 hover:text-pink-400 transition-colors p-1"
            title="GitHub"
          >
            <Github size={12} />
          </a>
          <a 
            href="https://www.linkedin.com/in/faujiya-h-35b70b32a/" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-gray-500 hover:text-cyan-400 transition-colors p-1"
            title="LinkedIn"
          >
            <Linkedin size={12} />
          </a>
        </div>
        <div>
          <span>© 2026 NexusReach AI. {t("copyright")}</span>
        </div>
      </footer>
    </div>
  );
}
