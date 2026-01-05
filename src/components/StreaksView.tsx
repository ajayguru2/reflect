import { useMemo } from "react";
import { format, subDays, getDay as getDayOfWeek } from "date-fns";
import { motion } from "framer-motion";
import { Flame, Trophy, TrendingUp } from "lucide-react";
import { useStore } from "../hooks/useStore";
import { HABITS } from "../types";

export function StreaksView() {
  const { getStreak, stats, getDay } = useStore();

  const today = new Date();

  // Get streaks for all habits
  const streaks = useMemo(() => {
    return HABITS.map((habit) => ({
      ...habit,
      current: getStreak(habit.key),
      best: stats.bestStreaks[habit.key],
    })).sort((a, b) => b.current - a.current);
  }, [getStreak, stats.bestStreaks]);

  // Generate last 60 days for heatmap
  const heatmapDays = useMemo(() => {
    const days = [];
    for (let i = 59; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayData = getDay(dateStr);

      // Calculate completion level (0-4)
      const coreHabits = HABITS.filter((h) => h.isCore);
      const completed = coreHabits.filter((h) => dayData[h.key]).length;
      const level = Math.floor((completed / coreHabits.length) * 4);

      days.push({
        date: dateStr,
        level,
        dayOfWeek: getDayOfWeek(date),
      });
    }
    return days;
  }, [getDay]);

  // Stats summary
  const totalActiveDays = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 60; i++) {
      const dateStr = format(subDays(today, i), "yyyy-MM-dd");
      const dayData = getDay(dateStr);
      const hasActivity = HABITS.some((h) => dayData[h.key]);
      if (hasActivity) count++;
    }
    return count;
  }, [getDay]);

  const StreakCard = ({
    habit,
    current,
    best,
    index,
  }: {
    habit: (typeof HABITS)[0];
    current: number;
    best: number;
    index: number;
  }) => (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`
        bg-white rounded-xl p-4 shadow-[var(--shadow-card)]
        ${current > 0 ? "border-l-4 border-sage" : ""}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{habit.emoji}</span>
          <div>
            <div className="font-medium text-charcoal">{habit.label}</div>
            <div className="text-sm text-charcoal-light">
              Best: {best} days
            </div>
          </div>
        </div>
        <div className="text-right">
          <div
            className={`text-2xl font-bold ${
              current > 0 ? "text-sage" : "text-charcoal-light"
            }`}
          >
            {current}
          </div>
          <div className="text-xs text-charcoal-light">
            {current > 0 ? "day streak" : "no streak"}
          </div>
        </div>
      </div>

      {/* Mini streak visualization */}
      {current > 0 && (
        <div className="mt-3 flex gap-1">
          {Array.from({ length: Math.min(current, 14) }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i < 7 ? "bg-sage" : i < 14 ? "bg-sage/70" : "bg-sage/40"
              }`}
            />
          ))}
          {current > 14 && (
            <span className="text-xs text-charcoal-light ml-1">
              +{current - 14}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );

  const getHeatmapColor = (level: number) => {
    switch (level) {
      case 0:
        return "bg-cream-dark";
      case 1:
        return "bg-sage/30";
      case 2:
        return "bg-sage/50";
      case 3:
        return "bg-sage/70";
      case 4:
        return "bg-sage";
      default:
        return "bg-cream-dark";
    }
  };

  return (
    <div className="min-h-full p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-charcoal flex items-center gap-2">
          🔥 Streaks
        </h1>
        <p className="text-charcoal-light">
          Consistency builds mastery
        </p>
      </motion.div>

      {/* Summary stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3"
      >
        <div className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)] text-center">
          <Flame className="w-6 h-6 text-coral mx-auto mb-1" />
          <div className="text-2xl font-bold text-charcoal">
            {streaks.reduce((sum, s) => sum + s.current, 0)}
          </div>
          <div className="text-xs text-charcoal-light">Active Streaks</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)] text-center">
          <Trophy className="w-6 h-6 text-amber mx-auto mb-1" />
          <div className="text-2xl font-bold text-charcoal">
            {Math.max(...Object.values(stats.bestStreaks))}
          </div>
          <div className="text-xs text-charcoal-light">Best Ever</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)] text-center">
          <TrendingUp className="w-6 h-6 text-sage mx-auto mb-1" />
          <div className="text-2xl font-bold text-charcoal">
            {totalActiveDays}
          </div>
          <div className="text-xs text-charcoal-light">Active Days</div>
        </div>
      </motion.div>

      {/* Heatmap */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <h3 className="font-medium text-charcoal mb-4">Last 60 Days</h3>
        <div className="grid grid-cols-10 gap-1">
          {heatmapDays.map((day) => (
            <div
              key={day.date}
              className={`w-4 h-4 rounded-sm ${getHeatmapColor(day.level)}`}
              title={`${format(new Date(day.date), "MMM d")}: ${
                ["No activity", "Light", "Moderate", "Good", "Perfect"][day.level]
              }`}
            />
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 mt-3">
          <span className="text-xs text-charcoal-light">Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={`w-3 h-3 rounded-sm ${getHeatmapColor(level)}`}
            />
          ))}
          <span className="text-xs text-charcoal-light">More</span>
        </div>
      </motion.div>

      {/* Individual streaks */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <h3 className="font-medium text-charcoal">All Habits</h3>
        {streaks.map((streak, index) => (
          <StreakCard
            key={streak.key}
            habit={streak}
            current={streak.current}
            best={streak.best}
            index={index}
          />
        ))}
      </motion.div>

      {/* Motivational footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center py-4"
      >
        <p className="text-charcoal-light italic">
          {totalActiveDays >= 50
            ? "Incredible consistency. You're building something permanent."
            : totalActiveDays >= 30
            ? "Strong foundation. Keep showing up."
            : totalActiveDays >= 14
            ? "Momentum building. Stay the course."
            : "Every day counts. Start now."}
        </p>
      </motion.div>
    </div>
  );
}
