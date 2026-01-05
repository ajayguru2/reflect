import { useMemo, useState, useEffect } from "react";
import { format, isSaturday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Quote } from "lucide-react";
import { useStore } from "../hooks/useStore";
import { HABITS } from "../types";
import { HabitCard } from "./HabitCard";
import { ActivityRings } from "./ActivityRings";

// Motivational quotes collection
const QUOTES = [
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
  { text: "The secret of your future is hidden in your daily routine.", author: "Mike Murdock" },
  { text: "Small disciplines repeated with consistency every day lead to great achievements gained slowly over time.", author: "John C. Maxwell" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { text: "You'll never change your life until you change something you do daily.", author: "John C. Maxwell" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "It's not about having time, it's about making time.", author: "Unknown" },
  { text: "The difference between who you are and who you want to be is what you do.", author: "Unknown" },
  { text: "Progress, not perfection.", author: "Unknown" },
  { text: "One day or day one. You decide.", author: "Unknown" },
  { text: "Your habits shape your identity, and your identity shapes your habits.", author: "James Clear" },
  { text: "Every action you take is a vote for the type of person you wish to become.", author: "James Clear" },
  { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
  { text: "Be patient with yourself. Self-growth is tender; it's holy ground.", author: "Stephen Covey" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  { text: "What you do today can improve all your tomorrows.", author: "Ralph Marston" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "Build your habits, and your habits will build you.", author: "Unknown" },
  { text: "Consistency is more important than perfection.", author: "Unknown" },
];

export function TodayView() {
  const today = format(new Date(), "yyyy-MM-dd");
  const isSaturdayToday = isSaturday(new Date());
  const hour = new Date().getHours();

  const { getDay, toggleHabit, getStreak, getDayEnergy, settings, stats } =
    useStore();

  const day = getDay(today);
  const dayEnergy = getDayEnergy(today);

  // Quote cycling - changes every 30 seconds
  const [quoteIndex, setQuoteIndex] = useState(() => {
    // Start with a random quote based on time
    return Math.floor(Date.now() / 30000) % QUOTES.length;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 30000); // Change every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const currentQuote = QUOTES[quoteIndex];

  // Get greeting based on time
  const greeting = useMemo(() => {
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, [hour]);

  // Group habits by category
  const habitsByCategory = useMemo(() => {
    const groups: Record<string, typeof HABITS> = {
      morning: [],
      health: [],
      craft: [],
      builder: [],
      bonus: [],
    };

    HABITS.forEach((habit) => {
      // Skip builder if not Saturday
      if (habit.key === "builder" && !isSaturdayToday) return;
      groups[habit.category].push(habit);
    });

    return groups;
  }, [isSaturdayToday]);

  const coreCompleted = HABITS.filter((h) => h.isCore && day[h.key]).length;
  const coreTotal = HABITS.filter((h) => h.isCore).length;

  // Calculate ring progress for each category
  const ringProgress = useMemo(() => {
    // Health: morning walk + gym
    const healthHabits = HABITS.filter(h => h.category === "morning" || h.category === "health");
    const healthCompleted = healthHabits.filter(h => day[h.key]).length;
    const healthProgress = healthHabits.length > 0 ? Math.round((healthCompleted / healthHabits.length) * 100) : 0;

    // Craft: deep work + leetcode + learning
    const craftHabits = HABITS.filter(h => h.category === "craft");
    const craftCompleted = craftHabits.filter(h => day[h.key]).length;
    const craftProgress = craftHabits.length > 0 ? Math.round((craftCompleted / craftHabits.length) * 100) : 0;

    // Bonus: builder (Saturday) + chess
    const bonusHabits = HABITS.filter(h => {
      if (h.category === "builder" && !isSaturdayToday) return false;
      return h.category === "builder" || h.category === "bonus";
    });
    const bonusCompleted = bonusHabits.filter(h => day[h.key]).length;
    const bonusProgress = bonusHabits.length > 0 ? Math.round((bonusCompleted / bonusHabits.length) * 100) : 0;

    return { healthProgress, craftProgress, bonusProgress };
  }, [day, isSaturdayToday]);

  // Motivational message based on progress
  const motivationalMessage = useMemo(() => {
    if (dayEnergy === 100) return "Perfect day! You're unstoppable.";
    if (dayEnergy >= 80) return "Almost there! One more push.";
    if (dayEnergy >= 60) return "Solid progress. Keep building.";
    if (dayEnergy >= 40) return "Building momentum. Stay focused.";
    if (dayEnergy > 0) return "Good start. Keep going.";
    return "Fresh day ahead. Make it count.";
  }, [dayEnergy]);

  const CategorySection = ({
    title,
    habits,
    highlight = false,
  }: {
    title: string;
    habits: typeof HABITS;
    highlight?: boolean;
  }) => {
    if (habits.length === 0) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h3
          className={`
            text-xs font-semibold uppercase tracking-wider
            ${highlight ? "text-amber" : "text-charcoal-light"}
          `}
        >
          {title}
          {highlight && " ✨"}
        </h3>
        <div className="space-y-2">
          {habits.map((habit) => (
            <HabitCard
              key={habit.key}
              habit={habit}
              completed={day[habit.key]}
              streak={getStreak(habit.key)}
              onToggle={() => toggleHabit(today, habit.key)}
              highlight={highlight}
            />
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-full p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-charcoal">
          {hour < 12 ? "☀️" : hour < 17 ? "🌤️" : "🌙"} {greeting},{" "}
          {settings.name}
        </h1>
      </motion.div>

      {/* Motivational Quote Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-gradient-to-br from-coral/10 to-amber/10 rounded-xl p-4 border border-coral/20"
      >
        <div className="flex gap-3">
          <Quote size={20} className="text-coral shrink-0 mt-0.5" />
          <div className="space-y-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-charcoal leading-relaxed"
              >
                "{currentQuote.text}"
              </motion.p>
            </AnimatePresence>
            <p className="text-xs text-charcoal-light">— {currentQuote.author}</p>
          </div>
        </div>
      </motion.div>

      {/* Activity Rings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <ActivityRings
          rings={[
            {
              progress: ringProgress.healthProgress,
              color: "#FF6B6B",
              bgColor: "#FF6B6B30",
              label: "Health",
              icon: "💪",
            },
            {
              progress: ringProgress.craftProgress,
              color: "#4ADE80",
              bgColor: "#4ADE8030",
              label: "Craft",
              icon: "🎯",
            },
            {
              progress: ringProgress.bonusProgress,
              color: "#60A5FA",
              bgColor: "#60A5FA30",
              label: "Bonus",
              icon: "✨",
            },
          ]}
        />
      </motion.div>

      {/* Level & XP */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)] flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-coral/10 flex items-center justify-center">
            <span className="text-lg">⭐</span>
          </div>
          <div>
            <div className="font-semibold text-charcoal">
              Level {stats.level}: {stats.levelName}
            </div>
            <div className="text-sm text-charcoal-light">
              {stats.totalXP.toLocaleString()} XP
            </div>
          </div>
        </div>
      </motion.div>

      {/* Habits */}
      <div className="space-y-6">
        <CategorySection title="Morning" habits={habitsByCategory.morning} />
        <CategorySection title="Health" habits={habitsByCategory.health} />
        <CategorySection title="Craft" habits={habitsByCategory.craft} />
        {isSaturdayToday && (
          <CategorySection
            title="Builder"
            habits={habitsByCategory.builder}
            highlight
          />
        )}
        <CategorySection title="Bonus" habits={habitsByCategory.bonus} />
      </div>

      {/* Footer status */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="pt-4 border-t border-cream-dark"
      >
        <p className="text-center text-charcoal-light">
          {coreCompleted}/{coreTotal} complete · {motivationalMessage}
        </p>
      </motion.div>
    </div>
  );
}
