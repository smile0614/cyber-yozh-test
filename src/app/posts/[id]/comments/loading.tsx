export default function CommentsLoading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading comments">
      <div className="h-4 w-24 rounded bg-border" />
      <div className="mt-6 mb-10 space-y-3">
        <div className="h-3 w-40 rounded bg-border/70" />
        <div className="h-8 w-2/3 rounded bg-border" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex gap-4 rounded-xl border border-border bg-surface p-5">
              <div className="size-10 shrink-0 rounded-full bg-border" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded bg-border" />
                <div className="h-3 rounded bg-border/70" />
                <div className="h-3 w-4/5 rounded bg-border/70" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-96 rounded-2xl border border-border bg-surface" />
      </div>
    </div>
  );
}
