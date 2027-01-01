// The landing and the articles moved to yuston.app: old addresses lead to the same page there.
import { describe, expect, it } from "vitest";
import { YUSTON_URL } from "@/lib/yourlangcoach/content";
import { movedUrl } from "./MovedToYuston";
import { SITEMAP_PATHS, YUSTON_URL as BUILD_URL, movedPages, redirectHtml } from "../../../scripts/generate-social-pages.mjs";

describe("moved to yuston.app", () => {
  it.each([
    ["/yourlangcoach", "", "/"],
    ["/yourlangcoach/", "?lang=ru", "/?lang=ru"],
    ["/yourlangcoach/he", "?utm_source=fb", "/he?utm_source=fb"],
    ["/yourlangcoach/ru/articles/how-to-learn-a-language/", "", "/ru/articles/how-to-learn-a-language"],
  ])("%s%s", (pathname, search, expected) => {
    expect(movedUrl({ pathname, search, hash: "" })).toBe(`${YUSTON_URL}${expected}`);
  });

  it("the static pages and the app agree, and the sitemap no longer lists the old addresses", () => {
    expect(BUILD_URL).toBe(YUSTON_URL);
    for (const { path, to } of movedPages()) {
      expect(movedUrl({ pathname: path, search: "", hash: "" })).toBe(to);
      expect(redirectHtml(to)).toContain(`content="0; url=${to}"`);
      expect(SITEMAP_PATHS).not.toContain(path);
    }
  });
});
