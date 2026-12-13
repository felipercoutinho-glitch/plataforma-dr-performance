export default function Loading() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Carregando">
      <div className="h-7 w-48 rounded bg-border" />
      <div className="h-24 rounded-xl bg-border/70" />
      <div className="h-24 rounded-xl bg-border/70" />
    </div>
  );
}
