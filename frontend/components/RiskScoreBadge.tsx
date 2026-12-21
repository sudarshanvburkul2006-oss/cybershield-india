interface RiskScoreBadgeProps {
  score: number;
  level: string;
  size?: "sm" | "md" | "lg";
}

export function getRiskColor(score: number) {
  if (score >= 80) return { bg: "bg-red-900/50", border: "border-red-600", text: "text-red-400", ring: "#dc2626" };
  if (score >= 60) return { bg: "bg-orange-900/50", border: "border-orange-600", text: "text-orange-400", ring: "#ea580c" };
  if (score >= 30) return { bg: "bg-amber-900/50", border: "border-amber-600", text: "text-amber-400", ring: "#d97706" };
  return { bg: "bg-green-900/50", border: "border-green-600", text: "text-green-400", ring: "#16a34a" };
}

export default function RiskScoreBadge({ score, level, size = "md" }: RiskScoreBadgeProps) {
  const colors = getRiskColor(score);
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (score / 100) * circumference;

  if (size === "lg") {
    return (
      <div className={`inline-flex flex-col items-center gap-2 p-6 rounded-2xl border ${colors.bg} ${colors.border}`}>
        <div className="relative w-28 h-28">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
            <circle
              cx="40" cy="40" r="36" fill="none"
              stroke={colors.ring} strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold ${colors.text}`}>{score}</span>
            <span className="text-xs text-slate-500">/100</span>
          </div>
        </div>
        <span className={`text-sm font-semibold ${colors.text}`}>{level}</span>
      </div>
    );
  }

  if (size === "sm") {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${colors.bg} ${colors.border} ${colors.text}`}>
        {score}/100 — {level}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-xl border ${colors.bg} ${colors.border}`}>
      <div className="relative w-12 h-12">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <circle
            cx="40" cy="40" r="36" fill="none"
            stroke={colors.ring} strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-sm font-bold ${colors.text}`}>{score}</span>
        </div>
      </div>
      <div>
        <div className={`font-bold ${colors.text}`}>{level}</div>
        <div className="text-xs text-slate-500">Risk Score: {score}/100</div>
      </div>
    </div>
  );
}
