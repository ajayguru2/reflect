import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { HabitMeta } from "../types";

interface HabitCardProps {
  habit: HabitMeta;
  completed: boolean;
  streak: number;
  onToggle: () => void;
  disabled?: boolean;
  highlight?: boolean;
}

export function HabitCard({
  habit,
  completed,
  streak,
  onToggle,
  disabled = false,
  highlight = false,
}: HabitCardProps) {
  return (
    <motion.button
      onClick={onToggle}
      disabled={disabled}
      className={`
        w-full flex items-center gap-4 p-4 rounded-xl
        transition-all duration-200 ease-out
        ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        ${completed
          ? "bg-sage/10 border-2 border-sage"
          : "bg-white border-2 border-transparent hover:border-cream-dark"
        }
        ${highlight ? "ring-2 ring-amber ring-offset-2" : ""}
        shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)]
      `}
      whileTap={disabled ? {} : { scale: 0.98 }}
      layout
    >
      {/* Checkbox */}
      <motion.div
        className={`
          w-7 h-7 rounded-full flex items-center justify-center
          border-2 transition-colors duration-200
          ${completed
            ? "bg-sage border-sage text-white"
            : "border-charcoal-light"
          }
        `}
        animate={completed ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        {completed && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            <Check size={16} strokeWidth={3} />
          </motion.div>
        )}
      </motion.div>

      {/* Label and emoji */}
      <div className="flex-1 flex items-center gap-2">
        <span className="text-lg">{habit.emoji}</span>
        <span
          className={`
            font-medium transition-colors
            ${completed ? "text-charcoal" : "text-charcoal"}
          `}
        >
          {habit.label}
        </span>
      </div>

      {/* Streak badge */}
      {streak > 0 && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`
            flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium
            ${streak >= 7
              ? "bg-coral/10 text-coral"
              : "bg-amber/10 text-amber"
            }
          `}
        >
          <span>🔥</span>
          <span>{streak}</span>
        </motion.div>
      )}
    </motion.button>
  );
}
