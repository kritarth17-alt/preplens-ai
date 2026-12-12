interface MatchScoreGaugeProps {
  score: number;
  label: string;
}

export function MatchScoreGauge({ score, label }: MatchScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const size = 168;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const tone =
    clamped >= 75
      ? { stroke: '#10B981', text: 'text-emerald-400', tier: 'Strong Alignment' }
      : clamped >= 55
        ? { stroke: '#3B82F6', text: 'text-[#60A5FA]', tier: 'Competitive Fit' }
        : { stroke: '#F59E0B', text: 'text-amber-400', tier: 'Targeted Gaps' };

  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Resume match score ${clamped} percent: ${label || tone.tier}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#27272A"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
            {clamped}%
          </span>
          <span className="mt-1 text-xs font-medium text-[#A1A1AA]">Match Score</span>
        </div>
      </div>

      <p className={`mt-3 text-xs font-medium ${tone.text}`}>{label || tone.tier}</p>
    </div>
  );
}
