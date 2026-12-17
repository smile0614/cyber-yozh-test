import "server-only";
import { notFound } from "next/navigation";
import { getPost, getPosts, PAGE_SIZE } from "@/lib/api";
import { parsePostId } from "@/lib/routes";

export async function loadPost(rawId: string) {
  const id = parsePostId(rawId);
  if (id === null) notFound();

  const post = await getPost(id);
  if (!post) notFound();

  return post;
}

export async function firstPageParams() {
  const { posts } = await getPosts(0, PAGE_SIZE);
  return posts.length > 0 ? posts.map((post) => ({ id: String(post.id) })) : [{ id: "1" }];
}
