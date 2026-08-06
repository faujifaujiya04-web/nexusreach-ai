import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, MapPin, Globe, Clock, Send, CheckCircle2, Linkedin, Github } from "lucide-react";

export default function ContactPage() {
  const navigate = useNavigate();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", msg: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.msg) return;
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-gray-200 py-16 px-6 relative overflow-x-hidden font-sans">
      
      {/* Background aurora flows */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-200px] right-[10%] w-[600px] h-[600px] bg-cyan-600/5 rounded-full blur-[120px]"></div>
        <div className="absolute top-[-100px] left-[15%] w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-5xl mx-auto space-y-12 relative z-10">
        
        {/* Navigation back */}
        <div className="text-left">
          <button 
            onClick={() => navigate("/")}
            className="text-xs text-purple-400 hover:text-purple-300 font-semibold uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer bg-transparent border-none outline-none"
          >
            <span>← Back to Home</span>
          </button>
        </div>

        {/* Hero Title & Description */}
        <div className="text-center space-y-4">
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-950/20 px-3 py-1 rounded border border-purple-500/10">
            Let's Collaborate
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Connect With the <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Developer</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto font-light leading-relaxed font-sans">
            Have questions about NexusReach AI, AI-powered customer communication, Caspian integrations, Gemini AI, or enterprise automation? Feel free to reach out through email, LinkedIn, or GitHub. I'd be happy to connect, discuss the project, collaborate, or answer your questions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 items-stretch">
          
          {/* Left panel: Info channels */}
          <div className="lg:col-span-1 space-y-4 flex flex-col justify-between">
            
            {/* Email Card */}
            <a 
              href="mailto:faujifaujiya04@gmail.com"
              className="glass-card p-5 rounded-xl border border-white/5 bg-white/1 space-y-2.5 shadow-lg block hover-lift glass-reflection text-left cursor-pointer"
            >
              <div className="h-8 w-8 rounded-lg bg-purple-950/30 border border-purple-500/10 flex items-center justify-center text-purple-400">
                <Mail size={16} />
              </div>
              <h4 className="text-xs font-bold text-white">Email Address</h4>
              <p className="text-[11px] text-gray-400 font-light truncate hover:text-purple-400 transition">faujifaujiya04@gmail.com</p>
            </a>

            {/* LinkedIn Card */}
            <a 
              href="https://www.linkedin.com/in/faujiya-h-35b70b32a/"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card p-5 rounded-xl border border-white/5 bg-white/1 space-y-2.5 shadow-lg block hover-lift glass-reflection text-left cursor-pointer z-10"
            >
              <div className="h-8 w-8 rounded-lg bg-cyan-950/30 border border-cyan-500/10 flex items-center justify-center text-cyan-400">
                <Linkedin size={16} />
              </div>
              <h4 className="text-xs font-bold text-white">LinkedIn</h4>
              <p className="text-[11px] text-gray-400 font-light truncate hover:text-cyan-400 transition">linkedin.com/in/faujiya-h-35b70b32a/</p>
            </a>

            {/* GitHub Card */}
            <a 
              href="https://github.com/faujifaujiya04-web"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card p-5 rounded-xl border border-white/5 bg-white/1 space-y-2.5 shadow-lg block hover-lift glass-reflection text-left cursor-pointer"
            >
              <div className="h-8 w-8 rounded-lg bg-pink-950/30 border border-pink-500/10 flex items-center justify-center text-pink-400">
                <Github size={16} />
              </div>
              <h4 className="text-xs font-bold text-white">GitHub Profile</h4>
              <p className="text-[11px] text-gray-400 font-light truncate hover:text-pink-400 transition">github.com/faujifaujiya04-web</p>
            </a>

            {/* Info Grid (Location, Work Mode, Response Time) */}
            <div className="glass-card p-5 rounded-xl border border-white/5 bg-white/1 space-y-4 shadow-lg text-left">
              <div className="flex items-center space-x-3 text-xs">
                <MapPin size={14} className="text-red-400" />
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Location</span>
                  <span className="text-white font-medium">India 🇮🇳</span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs border-t border-white/5 pt-3">
                <Globe size={14} className="text-emerald-400" />
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Working Mode</span>
                  <span className="text-white font-medium">Remote • Available Worldwide</span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs border-t border-white/5 pt-3">
                <Clock size={14} className="text-amber-400" />
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Response Time</span>
                  <span className="text-white font-medium">Within 24 Hours</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right panel: Form submit card */}
          <div className="lg:col-span-2 glass-card p-8 rounded-2xl border border-white/10 bg-gradient-to-tr from-white/2 to-white/0 shadow-2xl flex items-center justify-center">
            {formSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="h-12 w-12 rounded-full bg-purple-950/25 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto animate-bounce">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="text-lg font-bold text-white">Message Dispatched!</h3>
                <p className="text-xs text-gray-400 font-light max-w-xs mx-auto">
                  Thank you for reaching out. Your query has been captured successfully.
                </p>
                <button
                  onClick={() => setFormSubmitted(false)}
                  className="px-5 py-2 text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="w-full space-y-5 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Your Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Email Address</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Message Content</label>
                  <textarea 
                    value={formData.msg}
                    onChange={(e) => setFormData({ ...formData, msg: e.target.value })}
                    required
                    rows={5}
                    placeholder="Describe your requirements or questions"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500 transition resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition active:scale-95 shadow-lg shadow-purple-500/25 cursor-pointer magnetic-lift"
                >
                  <span>Submit Message</span>
                  <Send size={12} />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
