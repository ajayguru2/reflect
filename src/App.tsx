import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, BarChart3, Flame, Sparkles, Settings } from "lucide-react";
import { listen } from "@tauri-apps/api/event";
import { format } from "date-fns";
import { TodayView } from "./components/TodayView";
import { WeekView } from "./components/WeekView";
import { StreaksView } from "./components/StreaksView";
import { CoachView } from "./components/CoachView";
import { SettingsView } from "./components/SettingsView";
import { useStore } from "./hooks/useStore";
import { HabitKey } from "./types";

type Tab = "today" | "week" | "streaks" | "coach" | "settings";

const tabs: { id: Tab; label: string; icon: typeof Calendar }[] = [
  { id: "today", label: "Today", icon: Calendar },
  { id: "week", label: "Week", icon: BarChart3 },
  { id: "streaks", label: "Streaks", icon: Flame },
  { id: "coach", label: "Coach", icon: Sparkles },
  { id: "settings", label: "Settings", icon: Settings },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("today");
  const toggleHabit = useStore((state) => state.toggleHabit);

  // Listen for menu bar habit toggle events
  useEffect(() => {
    const unlisten = listen<string>("toggle-habit", (event) => {
      const habit = event.payload as HabitKey;
      const today = format(new Date(), "yyyy-MM-dd");
      toggleHabit(today, habit);
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, [toggleHabit]);

  const renderView = () => {
    switch (activeTab) {
      case "today":
        return <TodayView />;
      case "week":
        return <WeekView />;
      case "streaks":
        return <StreaksView />;
      case "coach":
        return <CoachView />;
      case "settings":
        return <SettingsView />;
      default:
        return <TodayView />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-cream">
      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="bg-white border-t border-cream-dark px-2 py-2 safe-area-bottom">
        <div className="flex justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors ${
                  isActive
                    ? "text-coral"
                    : "text-charcoal-light hover:text-charcoal"
                }`}
              >
                <Icon
                  size={22}
                  className={isActive ? "stroke-[2.5]" : "stroke-[1.5]"}
                />
                <span className="text-xs font-medium">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-1 w-1 h-1 rounded-full bg-coral"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
