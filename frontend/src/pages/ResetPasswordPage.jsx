import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = (e) => {
    e.preventDefault();
    if (!password.trim() || !confirmPassword.trim()) return;
    
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    setError("");
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 flex items-center justify-center p-6 relative font-sans">
      <div className="absolute top-[30%] left-[30%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        <div className="text-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-xl shadow-purple-500/25 mx-auto mb-4">
            N
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Choose a new password</h1>
          <p className="text-xs text-gray-500 mt-1 font-light">Enter your new secure password below</p>
        </div>

        <div className="glass-card p-8 rounded-3xl border border-white/5 shadow-2xl space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-center space-x-2 text-left">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="space-y-4 text-center">
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2 text-left">
                <CheckCircle size={16} className="shrink-0" />
                <span>Password changed successfully! You can now log in using your new credentials.</span>
              </div>
              <Link
                to="/login"
                className="w-full block py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs text-center transition active:scale-95"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="text-left space-y-1.5">
                <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
                    required
                  />
                  <Lock size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <div className="text-left space-y-1.5">
                <label className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Confirm Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
                    required
                  />
                  <Lock size={14} className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                <span>{isLoading ? "Updating Password..." : "Update Password"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
