/** Anel de progresso com o valor no centro. */
export function ProgressRing({ value, label, size = 112 }: { value: number; label?: string; size?: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${pct}% ${label ?? ""}`.trim()}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="ring-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f8dc9c" />
            <stop offset="1" stopColor="#b9842f" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        {pct > 0 && (
          <circle
            className="ring-draw"
            style={{ "--ring": c } as React.CSSProperties}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="url(#ring-gold)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none" aria-hidden>
        <span className="font-display text-[26px] font-medium tabular-nums">
          {pct}
          <span className="text-sm text-gold-light">%</span>
        </span>
        {label && <span className="mt-1 text-[11px] text-muted">{label}</span>}
      </div>
    </div>
  );
}
