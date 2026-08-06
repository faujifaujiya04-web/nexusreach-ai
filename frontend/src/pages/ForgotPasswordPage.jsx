import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleResetRequest = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setIsLoading(true);
    // Simulate reset request email triggers
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 flex items-center justify-center p-6 relative font-sans">
      
      {/* Decorative background glows */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[30%] left-[30%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-xl shadow-purple-500/25 mx-auto mb-4">
            N
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Reset Password</h1>
          <p className="text-xs text-gray-500 mt-1 font-light">We will email you password recovery instructions</p>
        </div>

        {/* Glass Card */}
        <div className="glass-card p-8 rounded-3xl border border-white/5 shadow-2xl space-y-6">
          {success ? (
            <div className="space-y-4 text-center">
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2 text-left">
                <CheckCircle size={16} className="shrink-0" />
                <span>Recovery instructions have been sent to {email}. Check your spam filter if it doesn't arrive.</span>
              </div>
              <Link
                to="/login"
                className="w-full block py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs text-center transition active:scale-95"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleResetRequest} className="space-y-4">
              
              {/* Email */}
              <div className="text-left space-y-1.5">
                <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="steve@apple.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
                    required
                  />
                  <Mail size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                <span>{isLoading ? "Sending Instructions..." : "Send Reset Email"}</span>
              </button>

              <div className="text-center text-xs text-gray-500 pt-2">
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">
                  Back to Login
                </Link>
              </div>

            </form>
          )}
        </div>

      </div>

    </div>
  );
}
