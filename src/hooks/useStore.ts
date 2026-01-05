import { create } from "zustand";
import { persist } from "zustand/middleware";
import { format, startOfWeek, eachDayOfInterval, addDays } from "date-fns";
import {
  DayLog,
  HabitKey,
  UserStats,
  Settings,
  HABITS,
  LEVELS,
  MVW_REQUIREMENTS,
} from "../types";

interface StoreState {
  days: Record<string, DayLog>;
  stats: UserStats;
  settings: Settings;

  // Actions
  toggleHabit: (date: string, habit: HabitKey) => void;
  getDay: (date: string) => DayLog;
  getStreak: (habit: HabitKey) => number;
  getWeekProgress: () => {
    health: { current: number; total: number };
    craft: { current: number; total: number };
    builder: { done: boolean };
    mvw: { walks: number; gym: number; leetcode: number; learning: number };
  };
  getDayEnergy: (date: string) => number;
  getWeekShield: () => number;
  updateSettings: (settings: Partial<Settings>) => void;
}

const createEmptyDay = (date: string): DayLog => ({
  date,
  morningWalk: false,
  gym: false,
  deepWork: false,
  leetcode: false,
  learning: false,
  builder: false,
  chess: false,
});

const createEmptyStats = (): UserStats => ({
  totalXP: 0,
  level: 1,
  levelName: "Seeker",
  perfectDays: 0,
  weeksDefended: 0,
  currentStreaks: {
    morningWalk: 0,
    gym: 0,
    deepWork: 0,
    leetcode: 0,
    learning: 0,
    builder: 0,
    chess: 0,
  },
  bestStreaks: {
    morningWalk: 0,
    gym: 0,
    deepWork: 0,
    leetcode: 0,
    learning: 0,
    builder: 0,
    chess: 0,
  },
  achievements: [],
});

const calculateLevel = (xp: number): { level: number; name: string } => {
  let level = 1;
  let name = "Seeker";

  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      level = i + 1;
      name = LEVELS[i].name;
      break;
    }
  }

  return { level, name };
};

const getStreakMultiplier = (streak: number): number => {
  if (streak >= 30) return 3;
  if (streak >= 14) return 2.5;
  if (streak >= 7) return 2;
  if (streak >= 3) return 1.5;
  return 1;
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      days: {},
      stats: createEmptyStats(),
      settings: {
        name: "Friend",
        notifications: true,
      },

      getDay: (date: string) => {
        const { days } = get();
        return days[date] || createEmptyDay(date);
      },

      toggleHabit: (date: string, habit: HabitKey) => {
        const { days, stats } = get();
        const day = days[date] || createEmptyDay(date);
        const wasCompleted = day[habit];
        const newValue = !wasCompleted;

        // Find habit meta for XP
        const habitMeta = HABITS.find((h) => h.key === habit);
        if (!habitMeta) return;

        // Calculate XP change
        const currentStreak = get().getStreak(habit);
        const multiplier = getStreakMultiplier(currentStreak);
        const xpChange = Math.round(habitMeta.xp * multiplier) * (newValue ? 1 : -1);

        // Update day
        const updatedDay = { ...day, [habit]: newValue };

        // Recalculate stats
        const newTotalXP = Math.max(0, stats.totalXP + xpChange);
        const { level, name } = calculateLevel(newTotalXP);

        // Update streaks
        const newStreaks = { ...stats.currentStreaks };
        const newBestStreaks = { ...stats.bestStreaks };

        if (newValue) {
          newStreaks[habit] = currentStreak + 1;
          if (newStreaks[habit] > newBestStreaks[habit]) {
            newBestStreaks[habit] = newStreaks[habit];
          }
        }

        set({
          days: { ...days, [date]: updatedDay },
          stats: {
            ...stats,
            totalXP: newTotalXP,
            level,
            levelName: name,
            currentStreaks: newStreaks,
            bestStreaks: newBestStreaks,
          },
        });
      },

      getStreak: (habit: HabitKey) => {
        const { days } = get();
        let streak = 0;
        let currentDate = new Date();

        // Check from today backwards
        while (true) {
          const dateStr = format(currentDate, "yyyy-MM-dd");
          const day = days[dateStr];

          if (day && day[habit]) {
            streak++;
            currentDate = addDays(currentDate, -1);
          } else {
            break;
          }
        }

        return streak;
      },

      getWeekProgress: () => {
        const { days } = get();
        const today = new Date();
        const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
        const weekDays = eachDayOfInterval({
          start: weekStart,
          end: today,
        });

        let walks = 0;
        let gymCount = 0;
        let deepWorkCount = 0;
        let leetcodeCount = 0;
        let learningCount = 0;
        let builderDone = false;

        weekDays.forEach((date) => {
          const dateStr = format(date, "yyyy-MM-dd");
          const day = days[dateStr];
          if (day) {
            if (day.morningWalk) walks++;
            if (day.gym) gymCount++;
            if (day.deepWork) deepWorkCount++;
            if (day.leetcode) leetcodeCount++;
            if (day.learning) learningCount++;
            if (day.builder) builderDone = true;
          }
        });

        return {
          health: {
            current: walks + gymCount,
            total: weekDays.length + Math.min(4, weekDays.length), // walks + potential gym
          },
          craft: {
            current: deepWorkCount + leetcodeCount + learningCount,
            total: weekDays.length * 3, // 3 craft habits per day
          },
          builder: { done: builderDone },
          mvw: {
            walks,
            gym: gymCount,
            leetcode: leetcodeCount,
            learning: learningCount,
          },
        };
      },

      getDayEnergy: (date: string) => {
        const day = get().getDay(date);
        const coreHabits = HABITS.filter((h) => h.isCore);
        const completed = coreHabits.filter((h) => day[h.key]).length;
        return Math.round((completed / coreHabits.length) * 100);
      },

      getWeekShield: () => {
        const { mvw } = get().getWeekProgress();
        const requirements = [
          { current: mvw.walks, required: MVW_REQUIREMENTS.walks },
          { current: mvw.gym, required: MVW_REQUIREMENTS.gym },
          { current: mvw.leetcode, required: MVW_REQUIREMENTS.leetcode },
          { current: mvw.learning, required: MVW_REQUIREMENTS.learning },
        ];

        const totalProgress = requirements.reduce((sum, req) => {
          return sum + Math.min(req.current / req.required, 1);
        }, 0);

        return Math.round((totalProgress / requirements.length) * 100);
      },

      updateSettings: (newSettings: Partial<Settings>) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },
    }),
    {
      name: "reflect-storage",
    }
  )
);
