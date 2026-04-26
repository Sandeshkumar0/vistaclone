export function CardSkeleton({ lines = 2 }) {
  return (
    <div className="animate-pulse rounded-[26px] border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
      <div className="aspect-[4/3] w-full rounded-[20px] bg-slate-100" />
      <div className="mt-4 space-y-2">
        <div className="h-4 w-2/3 rounded-full bg-slate-100" />
        {Array.from({ length: lines }).map((_, index) => (
          <div key={index} className="h-3 w-full rounded-full bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
