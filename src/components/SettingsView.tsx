import { useState } from "react";
import { motion } from "framer-motion";
import { User, Bell, Key, Download, Check } from "lucide-react";
import { useStore } from "../hooks/useStore";

export function SettingsView() {
  const { settings, updateSettings, stats } = useStore();
  const [saved, setSaved] = useState(false);

  const handleNameChange = (name: string) => {
    updateSettings({ name });
    showSaved();
  };

  const handleNotificationsChange = (notifications: boolean) => {
    updateSettings({ notifications });
    showSaved();
  };

  const handleApiKeyChange = (apiKey: string) => {
    updateSettings({ apiKey: apiKey || undefined });
    showSaved();
  };

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const exportData = () => {
    const data = {
      stats,
      settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reflect-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-charcoal">⚙️ Settings</h1>
        <p className="text-charcoal-light">Customize your experience</p>
      </motion.div>

      {/* Saved indicator */}
      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-2 text-sage text-sm"
        >
          <Check size={16} />
          Saved
        </motion.div>
      )}

      {/* Name */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-3 mb-3">
          <User size={20} className="text-coral" />
          <span className="font-medium text-charcoal">Your Name</span>
        </div>
        <input
          type="text"
          value={settings.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Enter your name"
          className="w-full px-4 py-2 rounded-lg border border-cream-dark bg-cream focus:outline-none focus:ring-2 focus:ring-coral/50 text-charcoal"
        />
        <p className="text-xs text-charcoal-light mt-2">
          Used for greetings in the app
        </p>
      </motion.div>

      {/* Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-coral" />
            <div>
              <span className="font-medium text-charcoal">Notifications</span>
              <p className="text-xs text-charcoal-light">
                Smart nudges throughout the day
              </p>
            </div>
          </div>
          <button
            onClick={() => handleNotificationsChange(!settings.notifications)}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              settings.notifications ? "bg-sage" : "bg-charcoal-light"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                settings.notifications ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
      </motion.div>

      {/* API Key */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-3 mb-3">
          <Key size={20} className="text-coral" />
          <span className="font-medium text-charcoal">OpenAI API Key</span>
        </div>
        <input
          type="password"
          value={settings.apiKey || ""}
          onChange={(e) => handleApiKeyChange(e.target.value)}
          placeholder="sk-..."
          className="w-full px-4 py-2 rounded-lg border border-cream-dark bg-cream focus:outline-none focus:ring-2 focus:ring-coral/50 text-charcoal font-mono text-sm"
        />
        <p className="text-xs text-charcoal-light mt-2">
          Required for AI coaching features.{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-coral underline"
          >
            Get one here
          </a>
        </p>
      </motion.div>

      {/* Export Data */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download size={20} className="text-coral" />
            <div>
              <span className="font-medium text-charcoal">Export Data</span>
              <p className="text-xs text-charcoal-light">
                Download your progress as JSON
              </p>
            </div>
          </div>
          <button
            onClick={exportData}
            className="px-4 py-2 rounded-lg bg-cream text-charcoal font-medium hover:bg-cream-dark transition-colors"
          >
            Export
          </button>
        </div>
      </motion.div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <h3 className="font-medium text-charcoal mb-4">Your Journey</h3>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-coral">
              {stats.totalXP.toLocaleString()}
            </div>
            <div className="text-xs text-charcoal-light">Total XP</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-coral">
              Level {stats.level}
            </div>
            <div className="text-xs text-charcoal-light">{stats.levelName}</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-sage">
              {stats.perfectDays}
            </div>
            <div className="text-xs text-charcoal-light">Perfect Days</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-sage">
              {stats.weeksDefended}
            </div>
            <div className="text-xs text-charcoal-light">Weeks Defended</div>
          </div>
        </div>
      </motion.div>

      {/* Version */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center text-sm text-charcoal-light"
      >
        Reflect v1.0.0
      </motion.div>
    </div>
  );
}
