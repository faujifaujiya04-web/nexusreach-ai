import React, { useState } from "react";
import { CheckCircle, HelpCircle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PricingPage() {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState("monthly"); // "monthly" or "yearly"
  const [expandedFaq, setExpandedFaq] = useState(null);

  React.useEffect(() => {
    document.title = "NexusReach AI | Pricing";
  }, []);

  const plans = [
    {
      name: "Starter",
      desc: "For small teams getting started with automation.",
      monthlyPrice: 49,
      yearlyPrice: 39,
      features: [
        "1 Telegram Bot Integration",
        "SMTP Email Integration",
        "Short-term Chat Memory Context",
        "Lead Scoring & CRM logs",
        "1,000 AI replies per month",
        "Standard Email Support"
      ]
    },
    {
      name: "Pro",
      desc: "For growing SaaS companies scaling customer support.",
      monthlyPrice: 199,
      yearlyPrice: 159,
      features: [
        "Unlimited Telegram Bots",
        "5 Email Inboxes connected",
        "RAG PDF Knowledge Base",
        "3-Layer memory context",
        "AI response supervisor audit",
        "5,000 AI replies per month",
        "Priority 24/7 Slack Support"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      desc: "For large companies requiring custom routing and compliance.",
      monthlyPrice: "Custom",
      yearlyPrice: "Custom",
      features: [
        "Slack, Discord, & SMS channels",
        "Unlimited email & bot slots",
        "Role-Based Access Control (RBAC)",
        "Dedicated vector database instance",
        "Hallucination validation checks",
        "Unlimited messages handled",
        "Dedicated Technical Account Manager"
      ]
    }
  ];

  const faqs = [
    { q: "How does the Caspian SDK integration work?", a: "Caspian acts as a unified channel stream listener. You connect your Telegram token or SMTP email, and Caspian forwards incoming webhook payloads into our single backend message receiver handler automatically." },
    { q: "Can I host this on my own servers?", a: "Yes! The platform is production-ready and Dockerized. You can connect it to any PostgreSQL cluster and run it locally or on cloud providers like Render and AWS." },
    { q: "What happens if Gemini API rate limits are hit?", a: "NexusReach is engineered with offline resiliencies. If Gemini returns 429 limits, our backend automatically falls back to regex-based local parsing to score CRM leads and log bookings, keeping your assistant online." }
  ];

  return (
    <div className="min-h-screen bg-darkBg text-gray-200 py-16 px-6 relative overflow-x-hidden font-sans">
      
      {/* Background aurora lights */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-200px] left-[20%] w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px]"></div>
        <div className="absolute top-[-100px] right-[25%] w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-6xl mx-auto space-y-16 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <button 
            onClick={() => navigate("/")}
            className="text-xs text-purple-400 hover:text-purple-300 font-semibold uppercase tracking-wider"
          >
            ← Back to Home
          </button>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Flexible, Scalable <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Pricing Tiers</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto font-light">
            Deploy on-premise or connect to our hosted cloud workspace.
          </p>

          {/* Toggle Switch */}
          <div className="inline-flex items-center bg-white/5 border border-white/10 rounded-xl p-1 mt-6">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                billingCycle === "monthly" ? "bg-purple-600 text-white" : "text-gray-400"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 ${
                billingCycle === "yearly" ? "bg-purple-600 text-white" : "text-gray-400"
              }`}
            >
              <span>Yearly</span>
              <span className="bg-cyan-500/20 text-cyan-400 text-[8px] px-1 rounded">20% off</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, idx) => {
            const isCustom = typeof plan.monthlyPrice === "string";
            const price = plan.monthlyPrice;
            const displayPrice = isCustom ? "Custom" : billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            
            return (
              <div 
                key={idx} 
                className={`glass-card p-8 rounded-3xl text-left relative flex flex-col justify-between h-[480px] ${
                  plan.popular 
                    ? "ring-2 ring-purple-600 border-transparent bg-purple-950/5 shadow-2xl shadow-purple-500/10" 
                    : "border-white/5"
                }`}
              >
                {plan.popular && (
                  <span className="absolute top-[-12px] right-6 bg-purple-600 text-white text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                    Popular
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-bold text-white mb-1.5">{plan.name}</h3>
                  <p className="text-[10px] text-gray-500 font-light mb-6 leading-tight">{plan.desc}</p>
                  
                  <div className="flex items-baseline space-x-1 mb-6">
                    <span className="text-4xl font-extrabold text-white">
                      {isCustom ? "Custom" : `$${displayPrice}`}
                    </span>
                    {!isCustom && <span className="text-xs text-gray-500">/mo</span>}
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start space-x-2 text-xs text-gray-400 font-light">
                        <CheckCircle size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => navigate("/login")}
                  className={`w-full py-3.5 rounded-xl text-xs font-bold text-center transition active:scale-95 cursor-pointer mt-6 ${
                    plan.popular
                      ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/25"
                      : "bg-white/5 border border-white/10 hover:bg-white/10 text-white"
                  }`}
                >
                  {isCustom ? "Contact Enterprise Sales" : "Get Started Now"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison Table */}
        <div className="glass-card p-6 rounded-3xl border border-white/5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 text-left">Detailed Capabilities Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-500">
                  <th className="pb-3 font-semibold uppercase">Workspace Feature</th>
                  <th className="pb-3 font-semibold uppercase">Starter</th>
                  <th className="pb-3 font-semibold uppercase">Pro</th>
                  <th className="pb-3 font-semibold uppercase">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Caspian Telegram Channels", s: "1 Bot", p: "Unlimited", e: "Unlimited + Dev Slots" },
                  { name: "Caspian SMTP Email Inboxes", s: "1 Inbox", p: "5 Inboxes", e: "Unlimited" },
                  { name: "Cosine Vector RAG Database", s: "—", p: "Yes (PDF/Text)", e: "Dedicated RAG Cluster" },
                  { name: "AI Hallucination Supervisor", s: "—", p: "Yes (90% Conf)", e: "Yes (99% Custom Conf)" },
                  { name: "Real-Time WebSocket Streams", s: "—", p: "Yes", e: "Yes" }
                ].map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-white/5 hover:bg-white/2 transition">
                    <td className="py-3.5 text-white font-medium">{row.name}</td>
                    <td className="py-3.5 text-gray-400 font-light">{row.s}</td>
                    <td className="py-3.5 text-gray-300 font-light">{row.p}</td>
                    <td className="py-3.5 text-cyan-400 font-bold">{row.e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Accordions */}
        <div className="space-y-6 max-w-3xl mx-auto text-left">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-center mb-6">Frequently Asked Questions</h3>
          <div className="space-y-3.5">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="p-5 bg-white/2 border border-white/5 rounded-2xl cursor-pointer hover:border-purple-500/20 transition"
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
              >
                <div className="flex justify-between items-center text-sm font-bold text-white">
                  <span>{faq.q}</span>
                  <span className="text-purple-400 font-semibold">{expandedFaq === idx ? "—" : "+"}</span>
                </div>
                {expandedFaq === idx && (
                  <p className="text-xs text-gray-400 font-light mt-3 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
