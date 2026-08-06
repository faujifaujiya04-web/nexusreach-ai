import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, CheckCircle, RefreshCw } from "lucide-react";

export default function EmailVerificationPage() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleVerify = () => {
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
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Email Verification</h1>
          <p className="text-xs text-gray-500 mt-1 font-light">Confirm your workspace access email</p>
        </div>

        <div className="glass-card p-8 rounded-3xl border border-white/5 shadow-2xl text-center space-y-6">
          <div className="h-16 w-16 bg-purple-600/10 border border-purple-500/20 rounded-full flex items-center justify-center text-purple-400 mx-auto">
            <Mail size={28} />
          </div>

          {success ? (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2 text-left justify-center">
                <CheckCircle size={16} className="shrink-0" />
                <span>Your email has been verified successfully!</span>
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs text-center transition active:scale-95"
              >
                Go to Dashboard
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-gray-400 font-light leading-relaxed">
                Click the button below to confirm and verify access privileges for your email address.
              </p>
              <button
                onClick={handleVerify}
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                <span>{isLoading ? "Verifying..." : "Verify Email Address"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
