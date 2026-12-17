import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  getRedirectUrl,
  getRewrittenUrl,
  isRewrite,
  unstable_doesMiddlewareMatch,
} from "next/experimental/testing/server";
import { config, proxy, REWRITE_MARK } from "./proxy";

const origin = "http://localhost:3000";
const run = (path: string) => proxy(new NextRequest(`${origin}${path}`));

describe("proxy matcher", () => {
  it.each(["/post-1", "/post-1-comments", "/post-abc", "/posts", "/posts/1", "/posts/1/comments"])(
    "запускается для %s",
    (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    },
  );

  it.each(["/", "/?page=2", "/favicon.ico", "/_next/static/chunk.js", "/postal"])(
    "не запускается для %s",
    (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    },
  );
});

describe("proxy", () => {
  it("rewrite /post-1 → /posts/1 без смены адреса", () => {
    const res = run("/post-1");
    expect(isRewrite(res)).toBe(true);
    expect(getRewrittenUrl(res)).toBe(`${origin}/posts/1`);
  });

  it("rewrite /post-1-comments → /posts/1/comments, query сохраняется", () => {
    const res = run("/post-1-comments?ref=feed");
    expect(getRewrittenUrl(res)).toBe(`${origin}/posts/1/comments?ref=feed`);
  });

  it("308 с внутреннего пути на публичный", () => {
    const res = run("/posts/3/comments");
    expect(res.status).toBe(308);
    expect(getRedirectUrl(res)).toBe(`${origin}/post-3-comments`);
  });

  it("невалидный id → rewrite на 404", () => {
    expect(getRewrittenUrl(run("/post-abc?x=1"))).toBe(`${origin}/404`);
  });

  it("помечает свой rewrite и не трогает повторный проход (нет цикла редиректов)", () => {
    const first = run("/post-1");
    expect(first.headers.get(`x-middleware-request-${REWRITE_MARK}`)).toBe("1");

    const secondPass = proxy(new NextRequest(`${origin}/posts/1`, { headers: { [REWRITE_MARK]: "1" } }));
    expect(isRewrite(secondPass)).toBe(false);
    expect(secondPass.status).toBe(200);
    expect(getRedirectUrl(secondPass)).toBeNull();
  });
});
