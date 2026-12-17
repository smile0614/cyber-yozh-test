import { NextResponse, type NextRequest } from "next/server";
import { resolveRoute } from "@/lib/routes";

export const REWRITE_MARK = "x-pretty-url-rewrite";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (request.headers.has(REWRITE_MARK)) return NextResponse.next();

  const result = resolveRoute(pathname);

  switch (result.type) {
    case "rewrite": {
      const url = request.nextUrl.clone();
      url.pathname = result.pathname;
      const headers = new Headers(request.headers);
      headers.set(REWRITE_MARK, "1");
      return NextResponse.rewrite(url, { request: { headers } });
    }
    case "redirect": {
      const url = request.nextUrl.clone();
      url.pathname = result.pathname;
      return NextResponse.redirect(url, 308);
    }
    case "not-found": {
      const url = request.nextUrl.clone();
      url.pathname = "/404";
      url.search = "";
      return NextResponse.rewrite(url);
    }
    case "pass":
      return NextResponse.next();
  }
}

export const config = {
  matcher: ["/(post-.*)", "/posts", "/posts/(.*)"],
};
