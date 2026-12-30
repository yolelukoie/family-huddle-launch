// Plain store link for ads: public/yourlangcoach/get/index.html (no discount code).
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ANDROID_URL, IPHONE_URL } from "./content";

const publicFile = (path: string) => readFileSync(resolve(__dirname, "../../../public", path), "utf8");
const html = publicFile("yourlangcoach/get/index.html");
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()![1];

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0.0",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const run = (search: string, userAgent: string, maxTouchPoints = 0) => {
  const replace = vi.fn();
  const meta: { content?: string } = {};
  const link: { href?: string } = {};
  const doc = { createElement: () => meta, head: { appendChild: vi.fn() }, getElementById: () => link };
  new Function("window", "document", "navigator", src)(
    { location: { search, replace } },
    doc,
    { userAgent, maxTouchPoints },
  );
  expect(replace).toHaveBeenCalledTimes(1);
  const target = replace.mock.calls[0][0] as string;
  expect(link.href).toBe(target);
  expect(meta.content).toBe(`0; url=${target}`);
  return target;
};

describe("static page public/yourlangcoach/get/index.html", () => {
  it.each(["", "?fbclid=test", "?utm_source=fb&utm_campaign=ru&c=YUSTON30"])("sends each device to its place, query %j", (search) => {
    expect(run(search, UA.iphone)).toBe(IPHONE_URL);
    expect(run(search, UA.ipad)).toBe(IPHONE_URL);
    expect(run(search, UA.mac, 5)).toBe(IPHONE_URL);
    expect(run(search, UA.android)).toBe(ANDROID_URL);
    expect(run(search, UA.windows)).toBe("/yourlangcoach?lang=ru");
    expect(run(search, UA.mac, 0)).toBe("/yourlangcoach?lang=ru");
  });

  it.each([
    ["?lang=en", "en"],
    ["?fbclid=test&lang=he", "he"],
    ["?lang=ru", "ru"],
    ["?lang=xx", "ru"],
    ["?lang=", "ru"],
    ["?lang=//evil.example", "ru"],
  ])("%s: a computer gets the site in %s, phones still get their store", (search, lang) => {
    expect(run(search, UA.windows)).toBe(`/yourlangcoach?lang=${lang}`);
    expect(run(search, UA.iphone)).toBe(IPHONE_URL);
    expect(run(search, UA.android)).toBe(ANDROID_URL);
  });

  it("has share tags without a discount, noindex and a fallback link", () => {
    expect(html).toMatch(/<title>[^<]*Yuston[^<]*<\/title>/);
    expect(html).toContain('property="og:title"');
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).toMatch(/<a id="continue" href="\/yourlangcoach\?lang=ru">Продолжить<\/a>/);
    expect(html.replace(/<script>[\s\S]*?<\/script>/g, "")).not.toMatch(/скидк|промокод|30\s*%/i);
  });

  it("is not claimed by the app's universal links or App Links", () => {
    expect(publicFile(".well-known/apple-app-site-association")).not.toContain("/yourlangcoach/get");
    expect(publicFile(".well-known/assetlinks.json")).not.toContain("/yourlangcoach/get");
  });
});
