import { motion } from "framer-motion";

interface Ring {
  progress: number; // 0-100
  color: string;
  bgColor: string;
  label: string;
  icon: string;
}

interface ActivityRingsProps {
  rings: Ring[];
  size?: number;
  strokeWidth?: number;
}

export function ActivityRings({ rings, size = 140, strokeWidth = 12 }: ActivityRingsProps) {
  const center = size / 2;
  const ringGap = strokeWidth + 3;

  return (
    <div className="flex items-center gap-6">
      {/* Rings */}
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {rings.map((ring, index) => {
            const radius = center - strokeWidth / 2 - index * ringGap;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (ring.progress / 100) * circumference;

            return (
              <g key={ring.label}>
                {/* Background ring */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.bgColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                />
                {/* Progress ring */}
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1, ease: "easeOut", delay: index * 0.15 }}
                  style={{
                    filter: `drop-shadow(0 0 4px ${ring.color}50)`,
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend - simple vertical list */}
      <div className="flex flex-col gap-2">
        {rings.map((ring) => (
          <div key={ring.label} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{
                backgroundColor: ring.color,
                boxShadow: `0 0 6px ${ring.color}50`
              }}
            />
            <span className="text-sm text-charcoal">
              {ring.icon} {ring.label}
            </span>
            <span
              className="text-sm font-bold ml-auto"
              style={{ color: ring.color }}
            >
              {ring.progress}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
