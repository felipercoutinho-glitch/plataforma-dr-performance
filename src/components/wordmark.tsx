import Image from "next/image";

/** Logo DP + "DOUTOR PERFORMANCE — MENTORING". */
export function Wordmark({ layout = "row", size = "md" }: { layout?: "row" | "stack"; size?: "sm" | "side" | "md" | "lg" }) {
  const logoH = { sm: 30, side: 50, md: 40, lg: 96 }[size];
  const title = { sm: "text-[10px] tracking-[0.08em]", side: "text-[12.5px] tracking-[0.1em]", md: "text-[13px] sm:text-[15px]", lg: "text-xl sm:text-2xl" }[size];
  const sub = { sm: "text-[8px]", side: "text-[10px]", md: "text-[10px] sm:text-[11px]", lg: "text-sm sm:text-base" }[size];
  const text = (
    <div className="flex flex-col items-center leading-none">
      <span className={`whitespace-nowrap font-display font-medium tracking-[0.14em] text-foreground ${title}`}>DOUTOR PERFORMANCE</span>
      <span className={`mt-1.5 flex items-center gap-2 font-display text-gold tracking-brand ${sub}`}>
        <span className={`h-px bg-gold/80 ${size === "sm" ? "w-4" : "w-6 sm:w-10"}`} aria-hidden />
        MENTORING
        <span className={`h-px bg-gold/80 ${size === "sm" ? "w-4" : "w-6 sm:w-10"}`} aria-hidden />
      </span>
    </div>
  );
  return (
    <div className={`flex ${layout === "stack" ? "flex-col items-center gap-4" : size === "sm" ? "items-center gap-2.5" : "items-center gap-3"}`}>
      <Image src="/img/logo-dp.png" alt="DP" width={Math.round(logoH * 2.29)} height={logoH} priority className="drop-shadow-[0_2px_8px_rgba(217,167,74,0.25)]" />
      {text}
    </div>
  );
}
