import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { GraduationCap, Sparkles, RefreshCw, Layers, Award, ShieldCheck } from "lucide-react";
import { learningAPI } from "../services/api";

export default function AILearningPage() {
  const [stats, setStats] = useState({
    total_corrections: 0,
    total_ai_replies: 0,
    correction_rate: 0.0,
    accuracy_estimate: 100.0,
    most_corrected_topic: "None",
    topic_distribution: []
  });

  const [corrections, setCorrections] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchLearningData();
  }, []);

  const fetchLearningData = async () => {
    setIsLoading(true);
    try {
      const statsData = await learningAPI.getStats();
      setStats(statsData);
      
      const correctionsData = await learningAPI.getCorrections();
      setCorrections(correctionsData);
    } catch (err) {
      console.error("Failed fetching learning metrics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header and Sync */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs text-gray-400 font-light">
            AI learning feedback loop tracking human corrections and model accuracy.
          </p>
        </div>
        <button
          onClick={fetchLearningData}
          className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition active:scale-95 cursor-pointer"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Total Corrections", val: stats.total_corrections, desc: "Human response overrides", icon: GraduationCap, color: "text-purple-400" },
          { title: "AI Replies Monitored", val: stats.total_ai_replies, desc: "Total system responses", icon: Layers, color: "text-cyan-400" },
          { title: "Correction Rate", val: `${stats.correction_rate}%`, desc: "Percent of replies edited", icon: Award, color: "text-amber-400" },
          { title: "Accuracy Rating", val: `${stats.accuracy_estimate}%`, desc: "Estimated semantic precision", icon: ShieldCheck, color: "text-emerald-400" }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 font-medium">{card.title}</p>
                <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">{card.val}</h3>
                <p className="text-[10px] text-gray-500 mt-1 font-medium uppercase tracking-wider">{card.desc}</p>
              </div>
              <div className={`h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center ${card.color}`}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Topic Distribution Chart */}
        <div className="glass-card p-6 rounded-2xl text-left flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles size={16} className="text-purple-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Corrected Topics</h3>
            </div>
            <p className="text-[10px] text-gray-500 font-light mb-6">
              Distribution of human agent corrections categorized by query intent topics.
            </p>
          </div>
          
          <div className="h-56">
            {stats.topic_distribution.length === 0 ? (
              <div className="text-center text-xs text-gray-500 py-20 italic">No corrections data.</div>
            ) : (
              <ResponsiveContainer width="100%" h="100%">
                <BarChart data={stats.topic_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="topic" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: "#0a0326", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }} />
                  <Bar dataKey="count" fill="#a855f7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Learning History list */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl text-left space-y-6">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Reinforcement Logs</h3>
            <p className="text-[10px] text-gray-500 font-light mt-1">
              Changelist records showing the difference between generated AI responses and final human edits.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-500">
                  <th className="pb-3 font-semibold uppercase tracking-wider">Topic</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Original AI Reply</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Human Edit</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Diff Summary</th>
                </tr>
              </thead>
              <tbody>
                {corrections.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-20 text-gray-600 italic">No corrections recorded yet.</td>
                  </tr>
                ) : (
                  corrections.map(corr => (
                    <tr key={corr.id} className="border-b border-white/5 hover:bg-white/2 transition">
                      <td className="py-3.5 pr-4">
                        <span className="px-2 py-0.5 rounded bg-purple-950/20 text-purple-400 border border-purple-500/20 text-[9px] font-bold uppercase tracking-wider">
                          {corr.topic}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 max-w-xs truncate font-light text-gray-500">{corr.original_ai_reply}</td>
                      <td className="py-3.5 pr-4 max-w-xs truncate font-light text-gray-300">{corr.human_reply}</td>
                      <td className="py-3.5 pr-4 max-w-xs truncate font-bold text-cyan-400">{corr.diff_summary}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
