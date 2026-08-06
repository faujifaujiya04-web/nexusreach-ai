import React from "react";
import { useNavigate } from "react-router-dom";
import { Cpu, Users, Eye, Target, ArrowRight } from "lucide-react";

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 py-16 px-6 relative overflow-x-hidden font-sans">
      
      {/* Background aurora glows */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-200px] left-[15%] w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px]"></div>
        <div className="absolute top-[-150px] right-[20%] w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-4xl mx-auto space-y-16 relative z-10">
        
        {/* Navigation back */}
        <div className="text-left">
          <button 
            onClick={() => navigate("/")}
            className="text-xs text-purple-400 hover:text-purple-300 font-semibold uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer"
          >
            <span>← Back to Home</span>
          </button>
        </div>

        {/* Hero Title */}
        <div className="text-center space-y-4">
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950/20 px-3 py-1 rounded border border-cyan-500/10">
            About NexusReach AI
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            The Future of Unified <br />
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">AI Communication</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto font-light leading-relaxed">
            NexusReach AI unifies fragmented customer channels into a single real-time multi-agent processing pipeline, protecting brand voice and driving revenue at scale.
          </p>
        </div>

        {/* Pillars / Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          {[
            {
              title: "Our Mission",
              desc: "To empower modern enterprises with seamless, multi-channel customer communications that coordinate CRM events, schedule bookings, and resolve questions autonomously.",
              icon: Target,
              color: "text-purple-400 bg-purple-950/20 border-purple-500/10"
            },
            {
              title: "Advanced AI Core",
              desc: "Powered by Caspian SDK channels and Gemini 2.0 LLMs, featuring dynamic memory loops, local regex offline fallbacks, and real-time supervisor auditing.",
              icon: Cpu,
              color: "text-cyan-400 bg-cyan-950/20 border-cyan-500/10"
            },
            {
              title: "Transparent Safety",
              desc: "We prioritize brand guardrails with our AI Supervisor check. Every draft is scanned for sentiment and hallucination probability before being dispatched.",
              icon: Eye,
              color: "text-pink-400 bg-pink-950/20 border-pink-500/10"
            },
            {
              title: "Built for Teams",
              desc: "Multi-tenant workspaces equipped with Role-Based Access Controls (RBAC) ensure Owners, Admins, Managers, and Sales Agents can cooperate smoothly.",
              icon: Users,
              color: "text-emerald-400 bg-emerald-950/20 border-emerald-500/10"
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="glass-card p-8 rounded-2xl border border-white/5 bg-gradient-to-b from-white/2 to-white/0 hover:border-white/10 transition group text-left space-y-4 shadow-xl"
              >
                <div className={`h-10 w-10 rounded-xl border flex items-center justify-center ${item.color}`}>
                  <Icon size={18} />
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-purple-400 transition">{item.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed font-light">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="glass-card p-10 rounded-3xl border border-white/5 bg-gradient-to-r from-purple-950/10 to-cyan-950/10 text-center space-y-6 shadow-2xl">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Experience NexusReach AI Today</h2>
          <p className="text-xs text-gray-400 max-w-md mx-auto font-light">
            Take a self-playing tour of the platform to check leads scoring, chat history summaries, and live diagnostics graphs.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition active:scale-95 shadow-lg shadow-purple-500/20 cursor-pointer"
          >
            <span>Launch Dashboard</span>
            <ArrowRight size={12} />
          </button>
        </div>

      </div>
    </div>
  );
}
