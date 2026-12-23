export function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="rise mb-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[32px] font-semibold leading-none tracking-[-0.01em] sm:text-[42px]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-foreground/65 sm:text-[17px]">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
