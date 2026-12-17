import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/api";
import { routes } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { total } = await getPosts(0, 1);
  const { posts } = await getPosts(0, total);

  return [
    { url: `${SITE_URL}${routes.home()}`, changeFrequency: "daily", priority: 1 },
    ...posts.flatMap((post) => [
      { url: `${SITE_URL}${routes.post(post.id)}`, priority: 0.8 },
      { url: `${SITE_URL}${routes.comments(post.id)}`, priority: 0.5 },
    ]),
  ];
}
