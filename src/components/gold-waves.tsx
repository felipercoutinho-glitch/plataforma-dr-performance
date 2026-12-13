/** Ondas douradas decorativas do fundo (tela de login). */
export function GoldWaves() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="wg" x1="0" x2="1">
          <stop offset="0" stopColor="#f5c66a" stopOpacity="0" />
          <stop offset="0.35" stopColor="#ffd98a" stopOpacity="0.95" />
          <stop offset="0.7" stopColor="#d99a3a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#d99a3a" stopOpacity="0" />
        </linearGradient>
        <filter id="wglow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <linearGradient id="wfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a12" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M-40 210 C 180 120, 300 40, 470 -10" stroke="url(#wg)" strokeWidth="8" fill="none" filter="url(#wglow)" />
      <path d="M-40 210 C 180 120, 300 40, 470 -10" stroke="url(#wg)" strokeWidth="1.6" fill="none" />
      <path d="M-20 575 C 260 545, 520 610, 760 700" stroke="url(#wg)" strokeWidth="9" fill="none" filter="url(#wglow)" />
      <path d="M-20 575 C 260 545, 520 610, 760 700 L -20 720 Z" fill="url(#wfill)" />
      <path d="M-20 575 C 260 545, 520 610, 760 700" stroke="url(#wg)" strokeWidth="1.8" fill="none" />
      <path d="M760 735 C 980 690, 1150 660, 1300 600" stroke="url(#wg)" strokeWidth="7" fill="none" filter="url(#wglow)" />
      <path d="M760 735 C 980 690, 1150 660, 1300 600" stroke="url(#wg)" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
