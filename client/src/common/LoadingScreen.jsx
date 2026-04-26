export default function LoadingScreen({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border border-line bg-white/80 p-10 shadow-soft">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span className="h-3 w-3 animate-pulse rounded-full bg-accent" />
        <span>{label}...</span>
      </div>
    </div>
  );
}
