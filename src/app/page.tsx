import { Suspense } from "react";
import { PostCardSkeleton, PostGrid } from "@/components/post-card";
import { PostFeed } from "@/components/post-feed";
import { getPosts, PAGE_SIZE } from "@/lib/api";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="mb-10 max-w-2xl">
        <p className="mb-3 font-mono text-xs tracking-widest text-accent uppercase">The feed</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Stories from the placeholder universe
        </h1>
        <p className="mt-4 text-lg text-muted">
          A hundred posts of finest lorem ipsum. Open any of them to read it in full and join the discussion.
        </p>
      </section>

      <Suspense fallback={<FeedSkeleton />}>
        <Feed searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const MAX_PAGES = 50;

async function Feed({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { page: rawPage } = await searchParams;
  const requested = Number(Array.isArray(rawPage) ? rawPage[0] : rawPage);
  const page = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), MAX_PAGES) : 1;

  const { posts, total } = await getPosts(0, page * PAGE_SIZE);

  return <PostFeed initialPosts={posts} total={total} pageSize={PAGE_SIZE} />;
}

function FeedSkeleton() {
  return (
    <PostGrid>
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </PostGrid>
  );
}
