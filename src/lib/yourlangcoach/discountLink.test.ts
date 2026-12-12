// Blogger discount links (plan analyst-blogger-discount-link-site-2026-12-05, W2).
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { appleOfferCodeUrl, cleanDiscountCode, playDiscountUrl } from "./discountLink";

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

describe("discount link URLs", () => {
  it("cleans a code", () => {
    expect(cleanDiscountCode("anna-30")).toBe("ANNA30");
    expect(cleanDiscountCode("ab")).toBe("");
    expect(cleanDiscountCode("A".repeat(25))).toBe("");
    expect(cleanDiscountCode("")).toBe("");
  });

  it("builds the Apple and Google Play addresses", () => {
    expect(appleOfferCodeUrl("ANNA30")).toBe("https://apps.apple.com/redeem?ctx=offercodes&id=6765670414&code=ANNA30");
    expect(playDiscountUrl("ANNA30")).toBe(
      "https://play.google.com/store/apps/details?id=com.yourlangcoach.app&referrer=discount%3DANNA30",
    );
  });
});

describe("static page public/yourlangcoach/d/index.html", () => {
  const html = readFileSync(resolve(__dirname, "../../../public/yourlangcoach/d/index.html"), "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const src = scripts[scripts.length - 1][1];

  const run = (search: string, ua: string, maxTouchPoints = 0) => {
    const replace = vi.fn();
    const meta: { httpEquiv?: string; content?: string } = {};
    const link: { href?: string } = {};
    const win = { location: { search, replace } };
    const doc = {
      createElement: () => meta,
      head: { appendChild: vi.fn() },
      getElementById: () => link,
    };
    const nav = { userAgent: ua, maxTouchPoints };
    new Function("window", "document", "navigator", "URLSearchParams", src)(win, doc, nav, URLSearchParams);
    expect(replace).toHaveBeenCalledTimes(1);
    const target = replace.mock.calls[0][0] as string;
    expect(link.href).toBe(target);
    expect(meta.content).toBe(`0; url=${target}`);
    return target;
  };

  it("sends an iPhone, an iPad and a touch Mac to Apple's offer-code page", () => {
    const apple = appleOfferCodeUrl("ANNA30");
    expect(run("?c=anna-30", UA.iphone)).toBe(apple);
    expect(run("?c=anna-30", UA.ipad)).toBe(apple);
    expect(run("?c=anna-30", UA.mac, 5)).toBe(apple);
  });

  it("sends Android to Google Play with the referrer", () => {
    expect(run("?c=anna-30", UA.android)).toBe(playDiscountUrl("ANNA30"));
  });

  it("sends a computer to the site page", () => {
    expect(run("?c=anna-30", UA.windows)).toBe("/yourlangcoach/d/ANNA30");
    expect(run("?c=anna-30", UA.mac, 0)).toBe("/yourlangcoach/d/ANNA30");
  });

  it("sends a missing or short code to the Yuston page", () => {
    expect(run("?c=ab", UA.iphone)).toBe("/yourlangcoach");
    expect(run("", UA.android)).toBe("/yourlangcoach");
  });

  it("has a Yuston title and share tags", () => {
    expect(html).toMatch(/<title>[^<]*Yuston[^<]*<\/title>/);
    expect(html).toContain('property="og:title"');
  });
});

describe("universal links", () => {
  it("do not claim /yourlangcoach/d", () => {
    const aasa = JSON.parse(readFileSync(resolve(__dirname, "../../../public/.well-known/apple-app-site-association"), "utf8"));
    const paths: string[] = aasa.applinks.details.flatMap((d: { paths: string[] }) => d.paths);
    expect(paths.filter((p) => p.startsWith("/yourlangcoach/d"))).toEqual([]);
  });
});
