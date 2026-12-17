import { describe, expect, it } from "vitest";
import { parsePostId, resolveRoute, routes } from "./routes";

describe("routes", () => {
  it("строит публичные URL из ТЗ", () => {
    expect(routes.post(1)).toBe("/post-1");
    expect(routes.comments(42)).toBe("/post-42-comments");
    expect(routes.home()).toBe("/");
    expect(routes.home(1)).toBe("/");
    expect(routes.home(3)).toBe("/?page=3");
  });
});

describe("parsePostId", () => {
  it.each(["1", "42", "100", "2147483647"])("принимает %s", (raw) => {
    expect(parsePostId(raw)).toBe(Number(raw));
  });

  it.each(["", "0", "01", "-1", "1.5", "1e3", " 1", "abc", "2147483648", "99999999999999999999"])(
    "отклоняет %j",
    (raw) => {
      expect(parsePostId(raw)).toBeNull();
    },
  );
});

describe("resolveRoute", () => {
  it("переписывает /post-{id} во внутренний маршрут", () => {
    expect(resolveRoute("/post-1")).toEqual({ type: "rewrite", pathname: "/posts/1" });
    expect(resolveRoute("/post-100")).toEqual({ type: "rewrite", pathname: "/posts/100" });
  });

  it("переписывает /post-{id}-comments во внутренний маршрут", () => {
    expect(resolveRoute("/post-7-comments")).toEqual({ type: "rewrite", pathname: "/posts/7/comments" });
  });

  it("канонизирует ведущие нули и слэш в конце", () => {
    expect(resolveRoute("/post-007")).toEqual({ type: "redirect", pathname: "/post-7" });
    expect(resolveRoute("/post-007-comments")).toEqual({ type: "redirect", pathname: "/post-7-comments" });
    expect(resolveRoute("/post-7/")).toEqual({ type: "redirect", pathname: "/post-7" });
  });

  it("редиректит прямые заходы на внутренние пути на публичные", () => {
    expect(resolveRoute("/posts/5")).toEqual({ type: "redirect", pathname: "/post-5" });
    expect(resolveRoute("/posts/5/comments")).toEqual({ type: "redirect", pathname: "/post-5-comments" });
    expect(resolveRoute("/posts")).toEqual({ type: "redirect", pathname: "/" });
  });

  it.each([
    "/post-0",
    "/post-000",
    "/post-",
    "/post-abc",
    "/post-1-comment",
    "/post-1-comments-extra",
    "/post-1/comments",
    "/post-1.5",
    "/post-99999999999999999999",
    "/posts/abc",
    "/posts/1/likes",
  ])("отдаёт 404 для %s", (pathname) => {
    expect(resolveRoute(pathname)).toEqual({ type: "not-found" });
  });

  it("не трогает чужие пути", () => {
    expect(resolveRoute("/")).toEqual({ type: "pass" });
    expect(resolveRoute("/about")).toEqual({ type: "pass" });
    expect(resolveRoute("/postal")).toEqual({ type: "pass" });
  });
});
