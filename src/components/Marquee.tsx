interface MarqueeProps {
  items: string[];
  className?: string;
}

export function Marquee({ items, className = '' }: MarqueeProps) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center whitespace-nowrap">
          <span className="px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] sm:text-[12px]">{item}</span>
          <span aria-hidden="true" className="text-[10px] opacity-60">
            ✳
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className="marquee-track flex w-max">
        {row}
        <div aria-hidden="true" className="flex shrink-0 items-center">
          {row}
        </div>
      </div>
    </div>
  );
}
