import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Mail, Lock, User, Building, Globe, Clock, RefreshCw, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { authAPI, getErrorMessage } from "../services/api";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("saas");
  const [country, setCountry] = useState("United States");
  const [timezone, setTimezone] = useState("UTC-05:00 (EST)");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Calculate password strength
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: "Empty", color: "bg-gray-700" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score === 1) return { score: 25, label: "Weak", color: "bg-red-500" };
    if (score === 2) return { score: 50, label: "Medium", color: "bg-amber-500" };
    if (score === 3) return { score: 75, label: "Strong", color: "bg-cyan-500" };
    return { score: 100, label: "Enterprise Secure", color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength(password);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify and try again.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      const registerData = {
        email,
        password,
        fullName,
        companyName,
        businessType,
        country,
        timezone,
        preferredLanguage
      };
      
      const res = await authAPI.register(registerData);
      
      // Setup default workspace config in localStorage
      localStorage.setItem("nexus_workspace", JSON.stringify({
        companyName: companyName || "My Enterprise Workspace",
        businessType,
        country,
        timezone,
        preferredLanguage,
        owner: fullName,
        theme: "dark",
        aiPersona: "professional"
      }));

      // Force onboarding wizard for newly registered workspace
      localStorage.removeItem("nexus_onboarding_done");
      localStorage.removeItem("nexus_token");
      localStorage.removeItem("nexus_user");

      // Redirect to login with state message
      navigate("/login", { state: { registered: true, email } });
    } catch (err) {
      console.error("Registration failed:", err);
      setError(getErrorMessage(err, "Registration failed. Email may already be in use."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 flex items-center justify-center p-6 relative font-sans">
      
      {/* Background glow particles */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] left-[25%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[140px] animate-pulse-slow"></div>
        <div className="absolute bottom-[10%] right-[25%] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px]"></div>
      </div>

      <div className="w-full max-w-xl relative z-10 space-y-6 my-8">
        
        {/* Header */}
        <div className="text-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-xl shadow-purple-500/25 mx-auto mb-3">
            N
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Create Enterprise Workspace</h1>
          <p className="text-xs text-gray-400 mt-1 font-light">Set up your AI Customer Communication Hub in seconds</p>
        </div>

        {/* Glass Card Form */}
        <div className="glass-card p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6 bg-[#0a0520]/80 backdrop-blur-xl">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center space-x-2 text-left"
            >
              <AlertCircle size={16} className="shrink-0 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Step 1: User & Business Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                    required
                  />
                  <User size={14} className="absolute left-3.5 top-3 text-gray-500" />
                </div>
              </div>

              {/* Company Name */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Company / Workspace</label>
                <div className="relative">
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Global Inc"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                    required
                  />
                  <Building size={14} className="absolute left-3.5 top-3 text-gray-500" />
                </div>
              </div>

              {/* Business Type */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Business Type</label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full bg-[#0d0729] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-purple-500 transition"
                >
                  <option value="saas">SaaS / Software</option>
                  <option value="ecommerce">E-Commerce & Retail</option>
                  <option value="healthcare">Healthcare & Biotech</option>
                  <option value="finance">Financial Services</option>
                  <option value="consulting">Agency / Consulting</option>
                </select>
              </div>

              {/* Country */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Country</label>
                <div className="relative">
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="United States"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                  />
                  <Globe size={14} className="absolute left-3.5 top-3 text-gray-500" />
                </div>
              </div>

              {/* Time Zone */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Timezone</label>
                <div className="relative">
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    placeholder="UTC-05:00 (EST)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                  />
                  <Clock size={14} className="absolute left-3.5 top-3 text-gray-500" />
                </div>
              </div>

              {/* Preferred Language */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Default Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full bg-[#0d0729] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-purple-500 transition"
                >
                  <option value="en">English (English)</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="ar">Arabic (العربية)</option>
                  <option value="fr">French (Français)</option>
                  <option value="de">German (Deutsch)</option>
                  <option value="es">Spanish (Español)</option>
                  <option value="ja">Japanese (日本語)</option>
                </select>
              </div>

            </div>

            {/* Step 2: Email & Credentials */}
            <div className="border-t border-white/10 pt-4 space-y-4">
              
              {/* Email */}
              <div className="text-left space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Work Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@acme.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                    required
                  />
                  <Mail size={14} className="absolute left-3.5 top-3 text-gray-500" />
                </div>
              </div>

              {/* Passwords Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Password */}
                <div className="text-left space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition pr-10"
                      required
                    />
                    <Lock size={14} className="absolute left-3.5 top-3 text-gray-500" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-gray-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="text-left space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition"
                      required
                    />
                    <Lock size={14} className="absolute left-3.5 top-3 text-gray-500" />
                  </div>
                </div>

              </div>

              {/* Password Strength Bar */}
              {password && (
                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-gray-400">Password Strength:</span>
                    <span className="font-bold text-white">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} transition-all duration-300`}
                      style={{ width: `${strength.score}%` }}
                    ></div>
                  </div>
                </div>
              )}

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-extrabold text-xs flex items-center justify-center space-x-2 transition shadow-lg shadow-purple-500/25 active:scale-95 disabled:opacity-50 cursor-pointer mt-2"
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
              <span>{isLoading ? "Creating Enterprise Workspace..." : "Create Free Workspace"}</span>
            </button>

          </form>

          {/* Login Redirect */}
          <div className="text-center text-xs text-gray-400 pt-2 border-t border-white/5">
            Already have a workspace?{" "}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-bold">
              Sign In Here
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}
