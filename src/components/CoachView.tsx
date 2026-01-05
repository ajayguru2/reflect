import { useState, useMemo } from "react";
import { format, subDays, isSaturday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, TrendingUp, RefreshCw, Loader2, AlertCircle, Clock, Target, Link2, Lightbulb } from "lucide-react";
import { useStore } from "../hooks/useStore";
import { HABITS, MVW_REQUIREMENTS, IDENTITY_STATEMENTS } from "../types";
import { getPatternInsight } from "../lib/ai";

// Parse AI insight into structured sections
function parseAIInsight(text: string): React.ReactNode {
  const lines = text.split("\n").filter((l) => l.trim());
  const sections: { type: "greeting" | "insight" | "encouragement"; title?: string; content: string; icon?: string }[] = [];

  let currentSection: typeof sections[0] | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Check for numbered insights like "1. **Time Patterns:**" or "1. Time Patterns:"
    const numberedMatch = trimmed.match(/^(\d+)\.\s*\*?\*?([^:*]+)\*?\*?:?\s*(.*)$/);
    if (numberedMatch) {
      if (currentSection) sections.push(currentSection);
      const title = numberedMatch[2].trim();
      const content = numberedMatch[3].trim();
      currentSection = {
        type: "insight",
        title,
        content,
        icon: getIconForTitle(title),
      };
      continue;
    }

    // Check for bold headers like "**Time Patterns:**"
    const boldMatch = trimmed.match(/^\*\*([^*]+)\*\*:?\s*(.*)$/);
    if (boldMatch && !trimmed.startsWith("-")) {
      if (currentSection) sections.push(currentSection);
      const title = boldMatch[1].trim();
      const content = boldMatch[2].trim();
      currentSection = {
        type: "insight",
        title,
        content,
        icon: getIconForTitle(title),
      };
      continue;
    }

    // Regular line - add to current section or create greeting/encouragement
    if (currentSection) {
      currentSection.content += " " + trimmed.replace(/^\*\*|\*\*$/g, "").replace(/^-\s*/, "");
    } else {
      // First lines are greeting, last lines are encouragement
      if (sections.length === 0 && !trimmed.match(/^\d+\./)) {
        sections.push({ type: "greeting", content: trimmed });
      }
    }
  }

  if (currentSection) sections.push(currentSection);

  // Check if last section looks like encouragement
  let lastInsightIdx = -1;
  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].type === "insight") {
      lastInsightIdx = i;
      break;
    }
  }
  if (lastInsightIdx >= 0 && lastInsightIdx < sections.length - 1) {
    // There's content after the last insight - mark as encouragement
    for (let i = lastInsightIdx + 1; i < sections.length; i++) {
      sections[i].type = "encouragement";
    }
  }

  // If no structured sections found, just render the text nicely
  if (sections.filter((s) => s.type === "insight").length === 0) {
    return (
      <div className="text-charcoal leading-relaxed">
        {text.split("\n").map((line, i) => (
          <p key={i} className={line.trim() ? "mb-2" : ""}>{line}</p>
        ))}
      </div>
    );
  }

  return (
    <>
      {sections.map((section, i) => {
        if (section.type === "greeting") {
          return (
            <div key={i} className="text-charcoal font-medium">
              {section.content}
            </div>
          );
        }

        if (section.type === "insight") {
          const IconComponent = getIconComponent(section.icon);
          return (
            <div
              key={i}
              className="bg-cream/50 rounded-lg p-4 border-l-4 border-coral"
            >
              <div className="flex items-center gap-2 mb-2">
                {IconComponent && <IconComponent size={16} className="text-coral" />}
                <span className="font-semibold text-charcoal">{section.title}</span>
              </div>
              <p className="text-charcoal-light text-sm leading-relaxed">
                {section.content}
              </p>
            </div>
          );
        }

        if (section.type === "encouragement") {
          return (
            <div key={i} className="text-center pt-2">
              <p className="text-charcoal font-medium italic">
                {section.content}
              </p>
            </div>
          );
        }

        return null;
      })}
    </>
  );
}

function getIconForTitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("time")) return "clock";
  if (lower.includes("skip") || lower.includes("pattern")) return "target";
  if (lower.includes("correlation") || lower.includes("connect")) return "link";
  return "lightbulb";
}

function getIconComponent(icon?: string) {
  switch (icon) {
    case "clock": return Clock;
    case "target": return Target;
    case "link": return Link2;
    case "lightbulb": return Lightbulb;
    default: return Lightbulb;
  }
}

export function CoachView() {
  const [isLoading, setIsLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { days, getDay, getStreak, getWeekProgress, settings, stats } = useStore();

  const today = new Date();
  const hour = today.getHours();
  const isSaturdayToday = isSaturday(today);

  // Analyze patterns from last 14 days
  const patterns = useMemo(() => {
    const analysis: {
      bestTimeForLeetcode: string;
      weakestDay: string;
      healthCraftCorrelation: boolean;
      currentMomentum: "high" | "medium" | "low";
      suggestions: string[];
    } = {
      bestTimeForLeetcode: "morning",
      weakestDay: "Wednesday",
      healthCraftCorrelation: true,
      currentMomentum: "medium",
      suggestions: [],
    };

    // Calculate momentum based on last 7 days
    let recentCompletions = 0;
    let totalPossible = 0;
    for (let i = 0; i < 7; i++) {
      const dateStr = format(subDays(today, i), "yyyy-MM-dd");
      const day = getDay(dateStr);
      const coreHabits = HABITS.filter((h) => h.isCore);
      recentCompletions += coreHabits.filter((h) => day[h.key]).length;
      totalPossible += coreHabits.length;
    }
    const completionRate = totalPossible > 0 ? recentCompletions / totalPossible : 0;

    if (completionRate >= 0.7) {
      analysis.currentMomentum = "high";
    } else if (completionRate >= 0.4) {
      analysis.currentMomentum = "medium";
    } else {
      analysis.currentMomentum = "low";
    }

    // Generate suggestions based on analysis
    const todayData = getDay(format(today, "yyyy-MM-dd"));
    const walkStreak = getStreak("morningWalk");
    const leetcodeStreak = getStreak("leetcode");

    if (!todayData.morningWalk && hour < 12) {
      analysis.suggestions.push(
        `Complete your morning walk now — ${walkStreak > 0 ? `you're on a ${walkStreak}-day streak!` : "start a new streak today!"}`
      );
    }

    if (!todayData.leetcode && hour >= 12 && hour < 20) {
      analysis.suggestions.push(
        leetcodeStreak > 0
          ? `One LeetCode problem keeps your ${leetcodeStreak}-day streak alive.`
          : "One LeetCode problem. Just one. Get it done before dinner."
      );
    }

    const { mvw } = getWeekProgress();
    if (mvw.walks < MVW_REQUIREMENTS.walks) {
      const needed = MVW_REQUIREMENTS.walks - mvw.walks;
      analysis.suggestions.push(
        `${needed} more walk${needed > 1 ? "s" : ""} needed for Minimum Viable Week.`
      );
    }

    if (isSaturdayToday && !todayData.builder) {
      analysis.suggestions.push(
        "It's Builder day! 90 minutes on your side project locks the week."
      );
    }

    return analysis;
  }, [getDay, getStreak, getWeekProgress, hour, isSaturdayToday]);

  // Morning briefing data
  const morningBriefing = useMemo(() => {
    const todayStr = format(today, "yyyy-MM-dd");
    const todayData = getDay(todayStr);
    const { mvw } = getWeekProgress();

    // Find habit closest to a milestone streak
    let streakHighlight = "";
    HABITS.forEach((habit) => {
      const streak = getStreak(habit.key);
      if (streak === 6) {
        streakHighlight = `${habit.emoji} ${habit.label}: Day 7 tomorrow earns Unstoppable badge!`;
      } else if (streak === 13) {
        streakHighlight = `${habit.emoji} ${habit.label}: 2 weeks streak tomorrow!`;
      } else if (streak === 29) {
        streakHighlight = `${habit.emoji} ${habit.label}: 30-day milestone tomorrow!`;
      }
    });

    if (!streakHighlight) {
      const longestStreak = HABITS.reduce(
        (best, habit) => {
          const streak = getStreak(habit.key);
          return streak > best.streak ? { habit, streak } : best;
        },
        { habit: HABITS[0], streak: 0 }
      );

      if (longestStreak.streak > 0) {
        streakHighlight = `${longestStreak.habit.emoji} ${longestStreak.habit.label}: ${longestStreak.streak}-day streak. Keep it going!`;
      } else {
        streakHighlight = "Start a new streak today. Every journey begins with day one.";
      }
    }

    // Quick win
    let quickWin = "";
    if (!todayData.morningWalk) {
      quickWin = "Morning walk — locks your health win early.";
    } else if (!todayData.deepWork) {
      quickWin = "One deep work session — your brain is fresh.";
    } else if (!todayData.leetcode) {
      quickWin = "One LeetCode problem — sharpen the craft.";
    } else {
      quickWin = "You're crushing it! Stay the course.";
    }

    // Week status
    const weekShield = Object.values(mvw).reduce((sum, val) => sum + val, 0);
    const weekNeeded = Object.values(MVW_REQUIREMENTS).reduce((sum, val) => sum + val, 0);
    const weekPercent = Math.round((weekShield / weekNeeded) * 100);

    return { streakHighlight, quickWin, weekPercent };
  }, [getDay, getStreak, getWeekProgress]);

  const getAICoaching = async () => {
    setIsLoading(true);
    setError(null);

    // Check for API key
    if (!settings.apiKey) {
      setError("Please add your OpenAI API key in Settings to use AI coaching.");
      setIsLoading(false);
      return;
    }

    try {
      const todayStr = format(today, "yyyy-MM-dd");
      const { mvw } = getWeekProgress();

      const context = {
        days,
        userName: settings.name,
        currentStreaks: stats.currentStreaks,
        todayData: getDay(todayStr),
        weekProgress: mvw,
      };

      const insight = await getPatternInsight(settings.apiKey, context);
      setAiInsight(insight);
    } catch (err) {
      console.error("AI coaching error:", err);
      if (err instanceof Error) {
        if (err.message.includes("401")) {
          setError("Invalid API key. Please check your OpenAI API key in Settings.");
        } else if (err.message.includes("429")) {
          setError("Rate limit exceeded. Please try again in a moment.");
        } else {
          setError("Failed to get AI insight. Please try again.");
        }
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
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
          <Sparkles className="text-coral" size={24} />
          Coach
        </h1>
        <p className="text-charcoal-light">Your AI-powered accountability partner</p>
      </motion.div>

      {/* Morning Briefing */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-coral/10 to-amber/10 rounded-xl p-5 border border-coral/20"
      >
        <h3 className="font-semibold text-charcoal mb-4 flex items-center gap-2">
          {hour < 12 ? "☀️" : hour < 17 ? "🌤️" : "🌙"}{" "}
          {hour < 12 ? "Morning Briefing" : hour < 17 ? "Afternoon Check-in" : "Evening Review"}
        </h3>

        <div className="space-y-4">
          {/* Focus */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-coral/20 flex items-center justify-center flex-shrink-0">
              🎯
            </div>
            <div>
              <div className="text-xs text-coral font-medium uppercase tracking-wide">
                Today's Focus
              </div>
              <div className="text-charcoal">{morningBriefing.streakHighlight}</div>
            </div>
          </div>

          {/* Quick Win */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-amber/20 flex items-center justify-center flex-shrink-0">
              ⚡
            </div>
            <div>
              <div className="text-xs text-amber font-medium uppercase tracking-wide">
                Quick Win
              </div>
              <div className="text-charcoal">{morningBriefing.quickWin}</div>
            </div>
          </div>

          {/* Week Status */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-sage/20 flex items-center justify-center flex-shrink-0">
              🛡️
            </div>
            <div>
              <div className="text-xs text-sage font-medium uppercase tracking-wide">
                Week Shield
              </div>
              <div className="text-charcoal">
                {morningBriefing.weekPercent >= 100
                  ? "Week defended! You've hit all MVW targets."
                  : morningBriefing.weekPercent >= 75
                  ? `Shield at ${morningBriefing.weekPercent}%. Almost there!`
                  : `Shield at ${morningBriefing.weekPercent}%. Keep building.`}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Momentum indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp
              size={20}
              className={
                patterns.currentMomentum === "high"
                  ? "text-sage"
                  : patterns.currentMomentum === "medium"
                  ? "text-amber"
                  : "text-coral"
              }
            />
            <span className="font-medium text-charcoal">Current Momentum</span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              patterns.currentMomentum === "high"
                ? "bg-sage/10 text-sage"
                : patterns.currentMomentum === "medium"
                ? "bg-amber/10 text-amber"
                : "bg-coral/10 text-coral"
            }`}
          >
            {patterns.currentMomentum === "high"
              ? "Strong"
              : patterns.currentMomentum === "medium"
              ? "Building"
              : "Needs Attention"}
          </span>
        </div>
      </motion.div>

      {/* Suggestions */}
      {patterns.suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
        >
          <h3 className="font-medium text-charcoal mb-3 flex items-center gap-2">
            <Brain size={18} className="text-coral" />
            Smart Suggestions
          </h3>
          <div className="space-y-3">
            {patterns.suggestions.map((suggestion, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-3 text-sm text-charcoal"
              >
                <span className="text-amber">•</span>
                <span>{suggestion}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* AI Insight */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-charcoal flex items-center gap-2">
            🤖 AI Pattern Analysis
            <span className="text-xs font-normal text-charcoal-light">(OpenAI)</span>
          </h3>
          <button
            onClick={getAICoaching}
            disabled={isLoading}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-coral/10 text-coral text-sm font-medium hover:bg-coral/20 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            {isLoading ? "Analyzing..." : "Get Insight"}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8 text-charcoal-light"
            >
              Analyzing your patterns with AI...
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-3 p-3 bg-coral/10 rounded-lg text-coral"
            >
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span className="text-sm">{error}</span>
            </motion.div>
          ) : aiInsight ? (
            <motion.div
              key="insight"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {parseAIInsight(aiInsight)}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8 text-charcoal-light"
            >
              {settings.apiKey
                ? 'Click "Get Insight" for personalized coaching based on your patterns.'
                : "Add your OpenAI API key in Settings to enable AI coaching."}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Identity reminder */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-charcoal to-charcoal-light rounded-xl p-5 text-white"
      >
        <h3 className="font-medium mb-3 opacity-80">Remember Who You Are</h3>
        <div className="space-y-2">
          {IDENTITY_STATEMENTS.map((statement, i) => (
            <p key={i} className="text-lg font-medium">
              "{statement}"
            </p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
