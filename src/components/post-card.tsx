import Link from "next/link";
import { capitalize, excerpt } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { Post } from "@/lib/types";

export function PostCard({ post, className = "" }: { post: Post; className?: string }) {
  return (
    <article
      className={`group relative flex flex-col rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted">
        <span>#{String(post.id).padStart(3, "0")}</span>
        <span>author {post.userId}</span>
      </div>
      <h2 className="mb-2 line-clamp-2 text-lg leading-snug font-semibold tracking-tight">
        <Link href={routes.post(post.id)} className="after:absolute after:inset-0 after:rounded-xl">
          {capitalize(post.title)}
        </Link>
      </h2>
      <p className="line-clamp-3 text-sm leading-relaxed text-muted">{excerpt(post.body)}</p>
      <span
        aria-hidden
        className="mt-4 text-sm font-medium text-accent opacity-70 transition-opacity group-hover:opacity-100"
      >
        Read post →
      </span>
    </article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 h-3 w-12 rounded bg-border" />
      <div className="mb-2 h-5 w-5/6 rounded bg-border" />
      <div className="mb-4 h-5 w-2/3 rounded bg-border" />
      <div className="space-y-2">
        <div className="h-3 rounded bg-border/70" />
        <div className="h-3 rounded bg-border/70" />
        <div className="h-3 w-3/4 rounded bg-border/70" />
      </div>
    </div>
  );
}

export function PostGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
