export default function PostLoading() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse" aria-busy="true" aria-label="Loading post">
      <div className="h-4 w-20 rounded bg-border" />
      <div className="mt-6 mb-8 space-y-3 border-b border-border pb-8">
        <div className="h-3 w-32 rounded bg-border/70" />
        <div className="h-9 w-11/12 rounded bg-border" />
        <div className="h-9 w-2/3 rounded bg-border" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-4 rounded bg-border/70" style={{ width: `${95 - i * 7}%` }} />
        ))}
      </div>
    </div>
  );
}
