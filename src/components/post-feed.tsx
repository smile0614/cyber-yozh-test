"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { loadMorePosts } from "@/app/actions";
import { routes } from "@/lib/routes";
import type { Post } from "@/lib/types";
import { PostCard, PostCardSkeleton, PostGrid } from "./post-card";

interface PostFeedProps {
  initialPosts: Post[];
  total: number;
  pageSize: number;
}

export function PostFeed({ initialPosts, total: initialTotal, pageSize }: PostFeedProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [total, setTotal] = useState(initialTotal);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadedPages = Math.ceil(posts.length / pageSize);
  const hasMore = posts.length < total;

  function loadMore(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (isPending) return;

    setError(null);
    startTransition(async () => {
      try {
        const next = await loadMorePosts(posts.length);
        startTransition(() => {
          setPosts((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            return [...prev, ...next.posts.filter((p) => !seen.has(p.id))];
          });
          setTotal(next.total);
        });
        window.history.replaceState(null, "", routes.home(loadedPages + 1));
      } catch {
        setError("Couldn't load more posts. Please try again.");
      }
    });
  }

  return (
    <section aria-labelledby="feed-title">
      <h2 id="feed-title" className="sr-only">
        Posts
      </h2>

      <PostGrid>
        {posts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            className={index >= initialPosts.length ? "animate-in" : ""}
          />
        ))}
        {isPending &&
          Array.from({ length: Math.min(pageSize, total - posts.length) }, (_, i) => (
            <PostCardSkeleton key={`skeleton-${i}`} />
          ))}
      </PostGrid>

      <div className="mt-10 flex flex-col items-center gap-3" aria-live="polite">
        <p className="text-sm text-muted">
          Showing <span className="font-medium text-foreground tabular-nums">{posts.length}</span> of{" "}
          <span className="tabular-nums">{total}</span> posts
        </p>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {hasMore ? (
          <Link
            href={routes.home(loadedPages + 1)}
            prefetch={false}
            scroll={false}
            onClick={loadMore}
            aria-disabled={isPending}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-all hover:gap-3 hover:opacity-90 aria-disabled:cursor-wait aria-disabled:opacity-60"
          >
            {isPending ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Loading…
              </>
            ) : (
              <>Show More ↓</>
            )}
          </Link>
        ) : (
          <p className="text-sm text-muted">You&apos;ve reached the end 🎉</p>
        )}
      </div>
    </section>
  );
}
