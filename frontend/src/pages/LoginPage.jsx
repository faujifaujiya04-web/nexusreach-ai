import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { ShieldCheck, Mail, Lock, RefreshCw, AlertCircle, Eye, EyeOff, CheckCircle2, Sparkles } from "lucide-react";
import { authAPI, getErrorMessage } from "../services/api";
import { motion } from "framer-motion";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const registeredSuccess = location.state?.registered;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    
    setError("");
    setIsLoading(true);
    try {
      await authAPI.login(email, password);
      if (rememberMe) {
        localStorage.setItem("nexus_remember_email", email);
      } else {
        localStorage.removeItem("nexus_remember_email");
      }
      navigate("/dashboard");
    } catch (err) {
      console.error("Login failed:", err);
      setError(getErrorMessage(err, "Invalid credentials. Please verify email and password."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setEmail("admin@nexusreach.ai");
    setPassword("admin123");
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 flex items-center justify-center p-6 relative font-sans">
      
      {/* Background glow particles */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[25%] left-[35%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[130px] animate-pulse-slow"></div>
        <div className="absolute bottom-[20%] right-[30%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[130px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-xl shadow-purple-500/25 mx-auto mb-3">
            N
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Welcome Back</h1>
          <p className="text-xs text-gray-400 mt-1 font-light">Sign in to your NexusReach AI Communication Control Center</p>
        </div>

        {/* Registration Success Alert */}
        {registeredSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2 text-left"
          >
            <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
            <span>Workspace created successfully! Please log in to complete your onboarding setup.</span>
          </motion.div>
        )}

        {/* Glass Form Card */}
        <div className="glass-card p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6 bg-[#0a0520]/80 backdrop-blur-xl">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center space-x-2 text-left"
            >
              <AlertCircle size={16} className="shrink-0 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Email */}
            <div className="text-left space-y-1.5">
              <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                  required
                />
                <Mail size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
              </div>
            </div>

            {/* Password */}
            <div className="text-left space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-[10px] text-purple-400 hover:text-purple-300 font-semibold">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition pr-10"
                  required
                />
                <Lock size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-white/5 border-white/10 text-purple-600 focus:ring-0 cursor-pointer"
                />
                <span className="text-[11px]">Remember this browser</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-extrabold text-xs flex items-center justify-center space-x-2 transition shadow-lg shadow-purple-500/25 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
              <span>{isLoading ? "Authenticating..." : "Sign In to Workspace"}</span>
            </button>

          </form>

          {/* Hackathon Demo Administrator Login Trigger */}
          <div className="p-3.5 bg-purple-950/20 border border-purple-500/20 text-purple-300 text-[11px] rounded-2xl text-left font-light leading-relaxed flex items-center justify-between space-x-2">
            <div>
              <span className="font-bold block text-white flex items-center space-x-1">
                <Sparkles size={12} className="text-purple-400 animate-pulse" />
                <span>Hackathon Demo Administrator</span>
              </span>
              <span className="text-[10px] text-gray-400">Pre-seeded evaluation credentials</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemoAdmin}
              className="px-3 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/30 text-white text-[10px] font-bold transition active:scale-95 cursor-pointer shrink-0"
            >
              Autofill Admin
            </button>
          </div>

          {/* Register Link */}
          <div className="text-center text-xs text-gray-400 pt-2 border-t border-white/5">
            Don't have an enterprise workspace?{" "}
            <Link to="/register" className="text-purple-400 hover:text-purple-300 font-bold">
              Create Free Workspace
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}
