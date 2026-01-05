export type HabitKey =
  | "morningWalk"
  | "gym"
  | "deepWork"
  | "leetcode"
  | "learning"
  | "builder"
  | "chess";

export interface DayLog {
  date: string; // YYYY-MM-DD
  morningWalk: boolean;
  gym: boolean;
  deepWork: boolean;
  leetcode: boolean;
  learning: boolean;
  builder: boolean;
  chess: boolean;
  notes?: string;
}

export interface HabitMeta {
  key: HabitKey;
  label: string;
  category: "morning" | "health" | "craft" | "builder" | "bonus";
  xp: number;
  emoji: string;
  isCore: boolean;
  dayRestriction?: number; // 0 = Sunday, 6 = Saturday
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlockedAt?: string;
}

export interface UserStats {
  totalXP: number;
  level: number;
  levelName: string;
  perfectDays: number;
  weeksDefended: number;
  currentStreaks: Record<HabitKey, number>;
  bestStreaks: Record<HabitKey, number>;
  achievements: Achievement[];
}

export interface Settings {
  name: string;
  notifications: boolean;
  apiKey?: string;
}

export interface AppState {
  days: Record<string, DayLog>;
  stats: UserStats;
  settings: Settings;
}

// Habit definitions
export const HABITS: HabitMeta[] = [
  {
    key: "morningWalk",
    label: "Morning walk",
    category: "morning",
    xp: 10,
    emoji: "🌅",
    isCore: true,
  },
  {
    key: "gym",
    label: "Gym",
    category: "health",
    xp: 15,
    emoji: "💪",
    isCore: true,
  },
  {
    key: "deepWork",
    label: "Deep work",
    category: "craft",
    xp: 20,
    emoji: "🎯",
    isCore: true,
  },
  {
    key: "leetcode",
    label: "LeetCode",
    category: "craft",
    xp: 15,
    emoji: "🧠",
    isCore: true,
  },
  {
    key: "learning",
    label: "Learning",
    category: "craft",
    xp: 10,
    emoji: "📚",
    isCore: true,
  },
  {
    key: "builder",
    label: "Side project",
    category: "builder",
    xp: 25,
    emoji: "🔨",
    isCore: false,
    dayRestriction: 6, // Saturday only
  },
  {
    key: "chess",
    label: "Chess",
    category: "bonus",
    xp: 5,
    emoji: "♟️",
    isCore: false,
  },
];

export const LEVELS = [
  { name: "Seeker", minXP: 0 },
  { name: "Apprentice", minXP: 100 },
  { name: "Practitioner", minXP: 300 },
  { name: "Craftsman", minXP: 600 },
  { name: "Master", minXP: 1000 },
  { name: "Sage", minXP: 2000 },
];

export const IDENTITY_STATEMENTS = [
  "I protect my health first.",
  "I build steadily, not desperately.",
];

// Minimum Viable Week requirements
export const MVW_REQUIREMENTS = {
  walks: 3,
  gym: 1,
  leetcode: 1,
  learning: 1,
};
