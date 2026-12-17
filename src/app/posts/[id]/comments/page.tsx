import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { CommentItem } from "@/components/comment-item";
import { CommentThread } from "@/components/comment-thread";
import { getComments } from "@/lib/api";
import { capitalize } from "@/lib/format";
import { routes } from "@/lib/routes";
import { firstPageParams, loadPost } from "../data";
import { addComment } from "./actions";

export const generateStaticParams = firstPageParams;

export async function generateMetadata({ params }: PageProps<"/posts/[id]/comments">): Promise<Metadata> {
  const post = await loadPost((await params).id);
  return {
    title: `Comments — ${capitalize(post.title)}`,
    alternates: { canonical: routes.comments(post.id) },
  };
}

export default async function CommentsPage({ params }: PageProps<"/posts/[id]/comments">) {
  const post = await loadPost((await params).id);
  const comments = await getComments(post.id);

  return (
    <div>
      <BackLink href={routes.post(post.id)}>Back to post</BackLink>

      <header className="mt-6 mb-10 max-w-3xl">
        <p className="mb-3 font-mono text-xs text-muted">Discussion · post #{post.id}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{capitalize(post.title)}</h1>
      </header>

      <CommentThread action={addComment.bind(null, post.id)} initialCount={comments.length}>
        {comments.length === 0 ? (
          <li className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            No comments yet — be the first!
          </li>
        ) : (
          comments.map((comment) => <CommentItem key={comment.id} {...comment} />)
        )}
      </CommentThread>
    </div>
  );
}
