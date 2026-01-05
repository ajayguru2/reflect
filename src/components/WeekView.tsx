import { format, startOfWeek, eachDayOfInterval, isSameDay, addDays } from "date-fns";
import { motion } from "framer-motion";
import { Shield, Heart, Brain, Hammer, Check } from "lucide-react";
import { useStore } from "../hooks/useStore";
import { HABITS, MVW_REQUIREMENTS } from "../types";

export function WeekView() {
  const { getWeekProgress, getDay, getWeekShield } = useStore();

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);
  const allWeekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const progress = getWeekProgress();
  const weekShield = getWeekShield();

  // Calculate percentages
  const healthPercent = Math.round(
    (progress.health.current / Math.max(1, progress.health.total)) * 100
  );
  const craftPercent = Math.round(
    (progress.craft.current / Math.max(1, progress.craft.total)) * 100
  );

  // MVW status
  const mvwStatus = {
    walks: {
      done: progress.mvw.walks >= MVW_REQUIREMENTS.walks,
      current: progress.mvw.walks,
      required: MVW_REQUIREMENTS.walks,
    },
    gym: {
      done: progress.mvw.gym >= MVW_REQUIREMENTS.gym,
      current: progress.mvw.gym,
      required: MVW_REQUIREMENTS.gym,
    },
    leetcode: {
      done: progress.mvw.leetcode >= MVW_REQUIREMENTS.leetcode,
      current: progress.mvw.leetcode,
      required: MVW_REQUIREMENTS.leetcode,
    },
    learning: {
      done: progress.mvw.learning >= MVW_REQUIREMENTS.learning,
      current: progress.mvw.learning,
      required: MVW_REQUIREMENTS.learning,
    },
  };

  const mvwComplete = Object.values(mvwStatus).every((s) => s.done);
  const mvwProgress = Object.values(mvwStatus).filter((s) => s.done).length;

  const ProgressBar = ({
    icon: Icon,
    label,
    percent,
    color,
  }: {
    icon: any;
    label: string;
    percent: number;
    color: string;
  }) => (
    <div className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon size={18} className={color} />
          <span className="font-medium text-charcoal">{label}</span>
        </div>
        <span className={`font-bold ${color}`}>{percent}%</span>
      </div>
      <div className="h-3 bg-cream-dark rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            color === "text-sage"
              ? "bg-gradient-to-r from-sage to-sage-light"
              : color === "text-coral"
              ? "bg-gradient-to-r from-coral to-coral-light"
              : "bg-gradient-to-r from-amber to-amber-light"
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-full p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-charcoal">
          📊 Week of {format(weekStart, "MMM d")}
        </h1>
        <p className="text-charcoal-light">
          {format(weekStart, "EEEE, MMM d")} – {format(weekEnd, "EEEE, MMM d")}
        </p>
      </motion.div>

      {/* Week Shield */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                weekShield >= 100
                  ? "bg-sage/20"
                  : weekShield >= 50
                  ? "bg-amber/20"
                  : "bg-coral/20"
              }`}
            >
              <Shield
                size={24}
                className={
                  weekShield >= 100
                    ? "text-sage"
                    : weekShield >= 50
                    ? "text-amber"
                    : "text-coral"
                }
              />
            </div>
            <div>
              <div className="font-bold text-lg text-charcoal">Week Shield</div>
              <div className="text-sm text-charcoal-light">
                {weekShield >= 100
                  ? "Defended!"
                  : weekShield >= 75
                  ? "Strong"
                  : weekShield >= 50
                  ? "Building"
                  : "Needs attention"}
              </div>
            </div>
          </div>
          <div className="text-3xl font-bold text-charcoal">{weekShield}%</div>
        </div>
        <div className="h-4 bg-cream-dark rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              weekShield >= 100
                ? "bg-gradient-to-r from-sage to-sage-light"
                : weekShield >= 50
                ? "bg-gradient-to-r from-amber to-sage"
                : "bg-gradient-to-r from-coral to-amber"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${weekShield}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      {/* Category Progress */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        <ProgressBar
          icon={Heart}
          label="Health"
          percent={healthPercent}
          color="text-sage"
        />
        <ProgressBar
          icon={Brain}
          label="Craft"
          percent={craftPercent}
          color="text-coral"
        />
        <div className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hammer size={18} className="text-amber" />
              <span className="font-medium text-charcoal">Builder</span>
            </div>
            {progress.builder.done ? (
              <span className="flex items-center gap-1 text-sage font-medium">
                <Check size={18} />
                Shipped!
              </span>
            ) : (
              <span className="text-charcoal-light">Saturday</span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Week Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <h3 className="font-medium text-charcoal mb-4">Daily Progress</h3>
        <div className="grid grid-cols-7 gap-2">
          {allWeekDays.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const dayData = getDay(dateStr);
            const isToday = isSameDay(date, today);
            const isPast = date < today;
            const isFuture = date > today;

            // Count completed core habits
            const coreHabits = HABITS.filter((h) => h.isCore);
            const completed = coreHabits.filter((h) => dayData[h.key]).length;
            const percent = Math.round((completed / coreHabits.length) * 100);

            return (
              <div key={dateStr} className="text-center">
                <div className="text-xs text-charcoal-light mb-1">
                  {format(date, "EEE")}
                </div>
                <div
                  className={`
                    w-10 h-10 mx-auto rounded-lg flex items-center justify-center text-sm font-medium
                    ${isToday ? "ring-2 ring-coral ring-offset-2" : ""}
                    ${isFuture ? "bg-cream-dark text-charcoal-light" : ""}
                    ${
                      isPast || isToday
                        ? percent === 100
                          ? "bg-sage text-white"
                          : percent >= 60
                          ? "bg-sage/50 text-charcoal"
                          : percent > 0
                          ? "bg-amber/50 text-charcoal"
                          : "bg-cream-dark text-charcoal-light"
                        : ""
                    }
                  `}
                >
                  {format(date, "d")}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* MVW Status */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-charcoal flex items-center gap-2">
            🛡️ Minimum Viable Week
          </h3>
          <span
            className={`text-sm font-medium ${
              mvwComplete ? "text-sage" : "text-charcoal-light"
            }`}
          >
            {mvwProgress}/4
          </span>
        </div>
        <div className="space-y-3">
          {[
            { key: "walks", label: "Walks", emoji: "🚶" },
            { key: "gym", label: "Gym", emoji: "💪" },
            { key: "leetcode", label: "LeetCode", emoji: "🧠" },
            { key: "learning", label: "Learning", emoji: "📚" },
          ].map(({ key, label, emoji }) => {
            const status = mvwStatus[key as keyof typeof mvwStatus];
            return (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={status.done ? "opacity-100" : "opacity-50"}>
                    {status.done ? "✓" : "○"}
                  </span>
                  <span className="text-sm text-charcoal">
                    {emoji} {label}
                  </span>
                </div>
                <span
                  className={`text-sm ${
                    status.done ? "text-sage font-medium" : "text-charcoal-light"
                  }`}
                >
                  {status.current}/{status.required}
                </span>
              </div>
            );
          })}
        </div>
        {!mvwComplete && (
          <div className="mt-4 pt-3 border-t border-cream-dark text-sm text-charcoal-light text-center">
            {4 - mvwProgress === 1
              ? "One more to defend the week!"
              : `${4 - mvwProgress} more to defend the week`}
          </div>
        )}
      </motion.div>
    </div>
  );
}
