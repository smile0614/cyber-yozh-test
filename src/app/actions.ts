"use server";

import { z } from "zod";
import { getPosts, PAGE_SIZE } from "@/lib/api";
import type { PostsPage } from "@/lib/types";

export async function loadMorePosts(start: number): Promise<PostsPage> {
  const offset = z.number().int().min(0).max(10_000).parse(start);
  return getPosts(offset, PAGE_SIZE);
}
