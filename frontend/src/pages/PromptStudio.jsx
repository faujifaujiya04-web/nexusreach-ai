import React, { useState, useEffect } from "react";
import { Settings, Save, ShieldAlert, Cpu, Sparkles, RefreshCw, Layers } from "lucide-react";
import { settingsAPI } from "../services/api";

export default function PromptStudio() {
  const [settings, setSettings] = useState({
    system_prompt: "",
    active_persona: "Customer Support",
    business_type: "SaaS",
    language: "English",
    temperature: 0.5,
    max_tokens: 1000
  });

  const [tgToken, setTgToken] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isConnectingTg, setIsConnectingTg] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await settingsAPI.get();
      if (data) {
        setSettings(data);
      }
    } catch (err) {
      console.error("Failed fetching settings:", err);
    }
  };

  const handlePersonaChange = (persona) => {
    // Standard default system templates based on selected preset
    const templates = {
      "Customer Support": "You are the professional Customer Support Agent at NexusReach. Resolve user queries quickly and politely using the RAG knowledge base. If sentiment becomes upset, let the user know you are escalating them to a human rep.",
      "Sales": "You are the expert B2B Sales Representative at NexusReach. Engage incoming leads, highlight pricing benefits, qualify their purchasing capability, score interest, and invite them to book a calendar slot.",
      "HR": "You are the Human Resources Assistant. Address employee queries, explain company handbook guidelines, record detail requests, and route feedback to the management board.",
      "Education": "You are the NexusLearning Academic Tutor. Explain mathematical, scientific, and technical coding concepts in structured markdown steps with simple analogies.",
      "Healthcare": "You are the Wellness Consultation Assistant. Provide general informational tips regarding nutrition, lifestyle, and exercise, while emphasizing that you do not provide professional medical diagnoses."
    };

    setSettings(prev => ({
      ...prev,
      active_persona: persona,
      system_prompt: templates[persona] || prev.system_prompt
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await settingsAPI.update(settings);
      alert("Prompt Studio settings updated successfully! AI Persona re-initialized.");
    } catch (err) {
      console.error("Failed updating settings:", err);
      alert("Failed updating prompt studio configs.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConnectTelegram = async (e) => {
    e.preventDefault();
    if (!tgToken.trim()) return;
    setIsConnectingTg(true);
    try {
      await settingsAPI.connectTelegram(tgToken);
      alert("Telegram bot connected successfully to Caspian SDK handler thread!");
      setTgToken("");
    } catch (err) {
      console.error("Failed connecting Telegram:", err);
      alert("Failed connecting Telegram. Make sure the token is valid.");
    } finally {
      setIsConnectingTg(false);
    }
  };

  const personas = ["Customer Support", "Sales", "HR", "Education", "Healthcare"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Dynamic System Prompt Customizer */}
      <div className="lg:col-span-2 glass-card p-6 rounded-2xl text-left space-y-6">
        <div className="flex items-center space-x-2">
          <Cpu size={16} className="text-purple-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Persona Playground</h3>
        </div>

        {/* Preset selections */}
        <div>
          <span className="text-[10px] text-gray-500 block uppercase font-bold mb-2.5">Select Agent Template Preset</span>
          <div className="flex flex-wrap gap-2">
            {personas.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => handlePersonaChange(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 cursor-pointer ${
                  settings.active_persona === p
                    ? "bg-purple-600 text-white shadow-md shadow-purple-500/20"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input parameters form */}
        <form onSubmit={handleSaveSettings} className="space-y-4">
          
          {/* Prompt textarea */}
          <div>
            <label className="text-[10px] text-gray-500 block uppercase font-bold mb-1.5">System Instruction Prompt</label>
            <textarea
              value={settings.system_prompt}
              onChange={(e) => setSettings(prev => ({ ...prev, system_prompt: e.target.value }))}
              rows={6}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 leading-relaxed font-light"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Language Selection */}
            <div>
              <label className="text-[10px] text-gray-500 block uppercase font-bold mb-1.5">Primary Language Priority</label>
              <select
                value={settings.language}
                onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
              </select>
            </div>

            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] text-gray-500 uppercase font-bold">Temperature (Creativity)</label>
                <span className="text-[10px] text-purple-400 font-bold">{settings.temperature}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full accent-purple-600"
              />
            </div>

          </div>

          {/* Save Button */}
          <div className="border-t border-white/5 pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
            >
              <Save size={14} />
              <span>{isSaving ? "Updating Prompt..." : "Apply Prompt Settings"}</span>
            </button>
          </div>

        </form>
      </div>

      {/* Caspian Channel Integrations */}
      <div className="space-y-8">
        
        {/* Telegram Bot Connector */}
        <div className="glass-card p-6 rounded-2xl text-left space-y-4">
          <div className="flex items-center space-x-2">
            <Layers size={16} className="text-cyan-400 animate-pulse" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Caspian Channels</h3>
          </div>
          
          <p className="text-[11px] text-gray-400 font-light leading-normal">
            NexusReach AI binds inbound channels dynamically. To link a new Telegram channel, submit your BotFather token below.
          </p>

          <form onSubmit={handleConnectTelegram} className="space-y-3">
            <input
              type="text"
              value={tgToken}
              onChange={(e) => setTgToken(e.target.value)}
              placeholder="e.g. 123456789:ABCdefGhI..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={isConnectingTg}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={12} className={isConnectingTg ? "animate-spin" : ""} />
              <span>{isConnectingTg ? "Connecting..." : "Bind Telegram Bot"}</span>
            </button>
          </form>
        </div>

        {/* Prompt Studio Guide */}
        <div className="glass-card p-6 rounded-2xl text-left space-y-3">
          <div className="flex items-center space-x-2">
            <Sparkles size={16} className="text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Configuration Tip</h3>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed font-light">
            NexusReach automatically caches your system prompt and dynamically updates the Multi-Agent intent router. Changing personas instantly updates the AI agent's replies, tone, and lead scoring logic.
          </p>
        </div>

      </div>

    </div>
  );
}
