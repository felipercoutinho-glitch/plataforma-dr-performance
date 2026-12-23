export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Carregando">
      <div className="h-10 w-64 rounded bg-white/10" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="aspect-[3/4] rounded-xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
