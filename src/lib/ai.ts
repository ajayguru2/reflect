import OpenAI from "openai";
import { format, subDays } from "date-fns";
import { DayLog, HABITS, MVW_REQUIREMENTS } from "../types";

interface CoachingContext {
  days: Record<string, DayLog>;
  userName: string;
  currentStreaks: Record<string, number>;
  todayData: DayLog;
  weekProgress: {
    walks: number;
    gym: number;
    leetcode: number;
    learning: number;
  };
}

const SYSTEM_PROMPT = `You are an inspiring personal coach for a habit tracking app called "Reflect". Your role is to help the user stay on track with their Perfect Day and Perfect Week system.

The user's identity statements are:
- "I protect my health first."
- "I build steadily, not desperately."

Their habits are organized into categories:
- MORNING: Morning walk (daily)
- HEALTH: Gym (3-4x per week)
- CRAFT: Deep work, LeetCode, Learning
- BUILDER: Side project (Saturday only)
- BONUS: Chess (optional)

Minimum Viable Week (MVW) requirements:
- 3 walks
- 1 gym session
- 1 LeetCode problem
- 1 learning session

Your coaching style:
- Be warm and encouraging, never guilt-tripping
- Celebrate wins, no matter how small
- Provide specific, actionable insights
- Reference their patterns and data
- Reinforce their identity statements
- Keep responses concise (2-4 sentences for quick insights, up to a paragraph for deeper analysis)
- Use occasional emojis sparingly for warmth

When analyzing patterns:
- Look for time-based patterns (best times for habits)
- Identify weak days or skip patterns
- Note correlations between habits
- Highlight momentum and streaks
- Acknowledge recovery and resilience`;

export async function getAICoaching(
  apiKey: string,
  context: CoachingContext,
  promptType: "morning" | "pattern" | "nudge" | "celebration"
): Promise<string> {
  if (!apiKey) {
    throw new Error("OpenAI API key is required");
  }

  const openai = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true, // Required for client-side usage
  });

  // Build context summary for the AI
  const contextSummary = buildContextSummary(context);

  let userPrompt = "";
  switch (promptType) {
    case "morning":
      userPrompt = `Give me a morning briefing. Today is ${format(new Date(), "EEEE, MMMM d")}.

Here's my current status:
${contextSummary}

Provide:
1. Today's focus (based on streaks at risk or opportunities)
2. A quick win I can accomplish early
3. Week shield status and what I need to defend the week`;
      break;

    case "pattern":
      userPrompt = `Analyze my patterns from the last 14 days:
${contextSummary}

Look for:
- Time patterns (when do I complete habits best?)
- Skip patterns (which days are weakest?)
- Correlations (do certain habits support others?)
- Momentum trends
- Recovery patterns after missed days

Give me 2-3 specific, actionable insights.`;
      break;

    case "nudge":
      userPrompt = `It's ${format(new Date(), "h:mm a")} and here's my status today:
${contextSummary}

Give me a gentle, encouraging nudge for what I should focus on next. Keep it to 1-2 sentences.`;
      break;

    case "celebration":
      userPrompt = `I just completed a habit! Here's my current status:
${contextSummary}

Give me a brief celebration message (1-2 sentences) that reinforces my identity and acknowledges my progress.`;
      break;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || "Keep going! You're building something great.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw error;
  }
}

function buildContextSummary(context: CoachingContext): string {
  const { days, userName, currentStreaks, todayData, weekProgress } = context;
  const today = new Date();

  // Build 14-day history summary
  const historyLines: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const date = subDays(today, i);
    const dateStr = format(date, "yyyy-MM-dd");
    const dayData = days[dateStr];

    if (dayData) {
      const completed = HABITS.filter((h) => dayData[h.key]).map((h) => h.label);
      const dayName = format(date, "EEE M/d");
      if (completed.length > 0) {
        historyLines.push(`${dayName}: ${completed.join(", ")}`);
      } else {
        historyLines.push(`${dayName}: (no habits completed)`);
      }
    }
  }

  // Current streaks
  const streakLines = Object.entries(currentStreaks)
    .filter(([_, streak]) => streak > 0)
    .map(([habit, streak]) => {
      const habitMeta = HABITS.find((h) => h.key === habit);
      return `${habitMeta?.label || habit}: ${streak} days`;
    });

  // Today's status
  const todayCompleted = HABITS.filter((h) => todayData[h.key]).map((h) => h.label);
  const todayPending = HABITS.filter((h) => !todayData[h.key] && h.isCore).map((h) => h.label);

  // MVW status
  const mvwStatus = [
    `Walks: ${weekProgress.walks}/${MVW_REQUIREMENTS.walks}`,
    `Gym: ${weekProgress.gym}/${MVW_REQUIREMENTS.gym}`,
    `LeetCode: ${weekProgress.leetcode}/${MVW_REQUIREMENTS.leetcode}`,
    `Learning: ${weekProgress.learning}/${MVW_REQUIREMENTS.learning}`,
  ];

  return `
User: ${userName}

**Last 14 Days:**
${historyLines.join("\n")}

**Current Streaks:**
${streakLines.length > 0 ? streakLines.join("\n") : "No active streaks"}

**Today (${format(today, "EEEE")}):**
- Completed: ${todayCompleted.length > 0 ? todayCompleted.join(", ") : "Nothing yet"}
- Pending core habits: ${todayPending.length > 0 ? todayPending.join(", ") : "All done!"}

**Minimum Viable Week Status:**
${mvwStatus.join("\n")}
`.trim();
}

export async function getMorningBriefing(
  apiKey: string,
  context: CoachingContext
): Promise<{ focus: string; quickWin: string; weekStatus: string }> {
  const response = await getAICoaching(apiKey, context, "morning");

  // Parse the response into sections (basic parsing)
  const lines = response.split("\n").filter((l) => l.trim());

  return {
    focus: lines[0] || "Focus on your health habits today.",
    quickWin: lines[1] || "Start with a quick morning walk.",
    weekStatus: lines[2] || "Keep building your week shield.",
  };
}

export async function getPatternInsight(
  apiKey: string,
  context: CoachingContext
): Promise<string> {
  return getAICoaching(apiKey, context, "pattern");
}

export async function getNudge(
  apiKey: string,
  context: CoachingContext
): Promise<string> {
  return getAICoaching(apiKey, context, "nudge");
}

export async function getCelebration(
  apiKey: string,
  context: CoachingContext
): Promise<string> {
  return getAICoaching(apiKey, context, "celebration");
}
