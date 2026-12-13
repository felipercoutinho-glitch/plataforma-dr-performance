export function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
        <h1 className="font-display text-[34px] font-bold leading-none sm:text-5xl">{title}</h1>
        {subtitle && (
          <>
            <span className="hidden h-12 w-px bg-gold/80 sm:block" aria-hidden />
            <p className="max-w-md text-[15px] text-foreground/85 sm:text-lg">{subtitle}</p>
          </>
        )}
      </div>
      {children}
    </div>
  );
}
