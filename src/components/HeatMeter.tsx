import type { Heat } from '../data/products';
import { heatLabels } from '../data/products';

interface HeatMeterProps {
  heat: Heat;
  showLabel?: boolean;
  className?: string;
}

export function HeatMeter({ heat, showLabel = false, className = '' }: HeatMeterProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="flex items-end gap-[3px]" role="img" aria-label={`Heat ${heat} of 5 — ${heatLabels[heat]}`}>
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className="w-[3px] bg-current transition-opacity duration-300"
            style={{ height: `${5 + level * 2.5}px`, opacity: level <= heat ? 1 : 0.22 }}
          />
        ))}
      </span>
      {showLabel && (
        <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
          {heat}/5 · {heatLabels[heat]}
        </span>
      )}
    </div>
  );
}
