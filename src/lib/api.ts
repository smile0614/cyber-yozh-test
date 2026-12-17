import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Comment, Post, PostsPage, SubmittedComment } from "./types";

const API_URL = (process.env.JSONPLACEHOLDER_URL ?? "https://jsonplaceholder.typicode.com").replace(/\/$/, "");

export const PAGE_SIZE = 12;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    signal: init?.signal ?? AbortSignal.timeout(10_000),
  });
  if (!res.ok && res.status !== 404) {
    throw new ApiError(`jsonplaceholder ${init?.method ?? "GET"} ${path} → ${res.status}`, res.status);
  }
  return res;
}

export async function getPosts(start: number, limit: number = PAGE_SIZE): Promise<PostsPage> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const res = await request(`/posts?_start=${start}&_limit=${limit}`);
  const posts = (await res.json()) as Post[];
  const total = Number(res.headers.get("x-total-count"));

  return { posts, total: Number.isFinite(total) && total > 0 ? total : start + posts.length };
}

export async function getPost(id: number): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post-${id}`);

  const res = await request(`/posts/${id}`);
  if (res.status === 404) return null;
  return (await res.json()) as Post;
}

export async function getComments(postId: number): Promise<Comment[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(`post-${postId}-comments`);

  const res = await request(`/posts/${postId}/comments`);
  if (res.status === 404) return [];
  return (await res.json()) as Comment[];
}

export async function createComment(
  postId: number,
  input: Pick<Comment, "name" | "email" | "body">,
): Promise<SubmittedComment> {
  const res = await request(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ ...input, postId }),
    headers: { "Content-Type": "application/json; charset=UTF-8" },
  });
  if (res.status === 404) throw new ApiError(`Post ${postId} not found`, 404);

  const created = (await res.json()) as Partial<Comment>;
  return {
    postId,
    id: Number(created.id) || 0,
    name: created.name ?? input.name,
    email: created.email ?? input.email,
    body: created.body ?? input.body,
    clientId: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
}
