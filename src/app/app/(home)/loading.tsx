export default function Loading() {
  return (
    <div className="animate-pulse space-y-4 p-5 sm:p-8" aria-label="Carregando">
      <div className="h-[300px] rounded-[20px] bg-white/5" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 rounded-[20px] bg-white/5" />
        ))}
      </div>
    </div>
  );
}
