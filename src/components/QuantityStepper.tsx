import { MinusIcon, PlusIcon } from './Icons';
import { MAX_QTY } from '../store/cart';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  label?: string;
  compact?: boolean;
}

export function QuantityStepper({ value, onChange, label = 'Quantity', compact = false }: QuantityStepperProps) {
  const size = compact ? 'h-8 w-8' : 'h-11 w-11';
  return (
    <div className="inline-flex items-center border border-ink/25" role="group" aria-label={label}>
      <button
        type="button"
        className={`${size} grid place-items-center transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink`}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        <MinusIcon className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-8 text-center font-mono text-[13px]" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${size} grid place-items-center transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink`}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
      >
        <PlusIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
