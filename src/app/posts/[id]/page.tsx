import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import { getComments, getPosts, PAGE_SIZE } from "@/lib/api";
import { capitalize, excerpt, pluralize, toProse } from "@/lib/format";
import { routes } from "@/lib/routes";
import { firstPageParams, loadPost } from "./data";

export const generateStaticParams = firstPageParams;

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const post = await loadPost((await params).id);
  return {
    title: capitalize(post.title),
    description: excerpt(post.body, 155),
    alternates: { canonical: routes.post(post.id) },
  };
}

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const post = await loadPost((await params).id);
  const [comments, { total }] = await Promise.all([getComments(post.id), getPosts(0, PAGE_SIZE)]);

  return (
    <article className="mx-auto max-w-2xl">
      <BackLink href={routes.home()}>All posts</BackLink>

      <header className="mt-6 mb-8 border-b border-border pb-8">
        <p className="mb-3 font-mono text-xs text-muted">
          Post #{post.id} · author {post.userId}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{capitalize(post.title)}</h1>
      </header>

      <p className="text-lg leading-relaxed first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.8] first-letter:font-semibold first-letter:text-accent">
        {toProse(post.body)}
      </p>

      <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">Join the discussion</p>
          <p className="text-sm text-muted">{pluralize(comments.length, "comment", "comments")} so far</p>
        </div>
        <Link
          href={routes.comments(post.id)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-white transition-all hover:gap-3 hover:opacity-90"
        >
          View comments →
        </Link>
      </div>

      <nav aria-label="Post navigation" className="mt-8 flex justify-between text-sm">
        {post.id > 1 ? (
          <Link href={routes.post(post.id - 1)} className="text-muted hover:text-foreground">
            ← Previous post
          </Link>
        ) : (
          <span />
        )}
        {post.id < total && (
          <Link href={routes.post(post.id + 1)} className="text-muted hover:text-foreground">
            Next post →
          </Link>
        )}
      </nav>
    </article>
  );
}
