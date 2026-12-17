export const routes = {
  home: (page?: number) => (page && page > 1 ? `/?page=${page}` : "/"),
  post: (id: number) => `/post-${id}`,
  comments: (id: number) => `/post-${id}-comments`,
} as const;

const MAX_ID = 2_147_483_647;

export function parsePostId(raw: string): number | null {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id <= MAX_ID ? id : null;
}

const PUBLIC_POST_RE = /^\/post-(\d+)(-comments)?\/?$/;
const INTERNAL_POST_RE = /^\/posts\/([^/]+)(\/comments)?\/?$/;

export type RouteResolution =
  | { type: "rewrite"; pathname: string }
  | { type: "redirect"; pathname: string }
  | { type: "not-found" }
  | { type: "pass" };

export function resolveRoute(pathname: string): RouteResolution {
  const pub = PUBLIC_POST_RE.exec(pathname);
  if (pub) {
    const [, rawId, comments] = pub;
    const id = parsePostId(rawId.replace(/^0+(?=\d)/, ""));
    if (id === null) return { type: "not-found" };

    const canonical = comments ? routes.comments(id) : routes.post(id);
    if (canonical !== pathname) return { type: "redirect", pathname: canonical };

    return {
      type: "rewrite",
      pathname: comments ? `/posts/${id}/comments` : `/posts/${id}`,
    };
  }

  if (pathname === "/posts" || pathname === "/posts/") {
    return { type: "redirect", pathname: routes.home() };
  }
  const internal = INTERNAL_POST_RE.exec(pathname);
  if (internal) {
    const [, rawId, comments] = internal;
    const id = parsePostId(rawId);
    if (id === null) return { type: "not-found" };
    return {
      type: "redirect",
      pathname: comments ? routes.comments(id) : routes.post(id),
    };
  }

  if (pathname.startsWith("/post-") || pathname.startsWith("/posts/")) {
    return { type: "not-found" };
  }

  return { type: "pass" };
}
