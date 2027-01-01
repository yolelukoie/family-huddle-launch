// What search engines and AI crawlers get: one address per language, the real landing text without
// JavaScript, the site's own domain and a sitemap.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "@/App";
import { ANDROID_URL, IPHONE_URL, PRICING, SITE_URL } from "@/lib/yourlangcoach/content";
import { homeEn, homeHe, homeRu } from "@/lib/yourlangcoach/homeTranslations";
import { renderLandingPages } from "@/lib/yourlangcoach/prerender";
import { PAGES, SITEMAP_PATHS, buildSitemap, transformHtml, withLandings } from "../../../scripts/generate-social-pages.mjs";

const HOME = { en: homeEn, ru: homeRu, he: homeHe } as const;
const headline = (lang: keyof typeof HOME) => {
  const { titleA, titleB, titleC } = HOME[lang].hero;
  return `${titleA}${titleB}${titleC}`;
};
const TEMPLATE = '<!doctype html><html lang="en"><head></head><body><div id="root"></div></body></html>';
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const canonical = (doc: Document) => doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute("href");

const open = (url: string) => {
  window.history.replaceState(null, "", url);
  return render(<App />);
};
const pick = (label: string) => fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: label }));
const h1 = () => document.querySelector("h1")!.textContent;

beforeEach(() => {
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  document.head.innerHTML = "";
  Reflect.deleteProperty(window.navigator, "language");
});

describe("static HTML of the landing", () => {
  const landings = renderLandingPages();
  const pages = withLandings(landings);
  const built = (path: string) => parse(transformHtml(TEMPLATE, pages.find((page) => page.path === path)!));

  it.each([
    ["en", "ltr", "/yourlangcoach"],
    ["ru", "ltr", "/yourlangcoach/ru"],
    ["he", "rtl", "/yourlangcoach/he"],
  ] as const)("%s: text, prices, stores, lang/dir, own canonical and hreflang", (lang, dir, path) => {
    const doc = built(path);
    const text = doc.getElementById("ylc-prerender")!;
    expect(text.querySelector("h1")!.textContent).toBe(headline(lang));
    for (const { price } of PRICING.plans) expect(text.textContent).toContain(price);
    const links = Array.from(text.querySelectorAll("a"), (a) => a.getAttribute("href"));
    expect(links).toEqual(expect.arrayContaining([ANDROID_URL, IPHONE_URL]));
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.documentElement.getAttribute("dir")).toBe(dir);
    expect(canonical(doc)).toBe(`${SITE_URL}${path}`);
    expect(
      Array.from(doc.querySelectorAll('link[rel="alternate"]'), (l) => [l.getAttribute("hreflang"), l.getAttribute("href")]),
    ).toEqual([
      ["en", `${SITE_URL}/yourlangcoach`],
      ["he", `${SITE_URL}/yourlangcoach/he`],
      ["ru", `${SITE_URL}/yourlangcoach/ru`],
      ["x-default", `${SITE_URL}/yourlangcoach`],
    ]);
  });

  it.each(["en", "ru", "he"] as const)("%s: the text is the same as the page React shows", (lang) => {
    const landing = landings.find((page) => page.lang === lang)!;
    const staticText = parse(landing.html).querySelector(".ylc-theme")!.textContent;
    window.localStorage.setItem("ylc-lang", lang);
    open(landing.path);
    expect(document.querySelector(".ylc-theme")!.textContent).toBe(staticText);
  });

  it("every page names this site; the old /tpp/app alias points at /tpp", () => {
    for (const page of pages) {
      const doc = parse(transformHtml(TEMPLATE, page));
      expect(canonical(doc)!.startsWith(`${SITE_URL}/yourlangcoach`)).toBe(true);
      expect(doc.querySelector('meta[property="og:url"]')!.getAttribute("content")).toBe(canonical(doc));
      expect(doc.documentElement.outerHTML).not.toContain("lovable.app");
    }
    expect(canonical(built("/yourlangcoach/tpp/app"))).toBe(`${SITE_URL}/yourlangcoach/tpp`);
    expect(pages).toHaveLength(PAGES.length + 2);
  });

  it("sitemap lists public pages only", () => {
    const urls = Array.from(buildSitemap().matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
    expect(urls).toEqual(SITEMAP_PATHS.map((path) => `${SITE_URL}${path}`));
    expect(urls).toContain(`${SITE_URL}/yourlangcoach/he`);
    expect(urls.filter((url) => /auth|\/d\/|\/t\/|teacher|\/get|discount/.test(url))).toEqual([]);
  });
});

describe("language addresses", () => {
  it.each(["ru", "he"] as const)("/yourlangcoach/%s wins over the stored choice and sets the head", (lang) => {
    window.localStorage.setItem("ylc-lang", "en");
    open(`/yourlangcoach/${lang}`);
    expect(h1()).toBe(headline(lang));
    expect(document.title).toBe(headline(lang));
    expect(canonical(document)).toBe(`${SITE_URL}/yourlangcoach/${lang}`);
    expect(document.documentElement.lang).toBe(lang);
    expect(document.documentElement.getAttribute("dir")).toBe(lang === "he" ? "rtl" : "ltr");
    expect(window.localStorage.getItem("ylc-lang")).toBe("en"); // a visit is not a choice
  });

  it("the switcher moves to the picked language's address and keeps the other parameters", () => {
    open("/yourlangcoach/ru?utm_source=fb#pricing");
    pick("עברית");
    expect(h1()).toBe(headline("he"));
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      "/yourlangcoach/he?utm_source=fb#pricing",
    );
    pick("English");
    expect(h1()).toBe(headline("en"));
    expect(window.location.pathname).toBe("/yourlangcoach");
    expect(canonical(document)).toBe(`${SITE_URL}/yourlangcoach`);
    expect(document.documentElement.getAttribute("dir")).toBeNull();
    expect(window.localStorage.getItem("ylc-lang")).toBe("en");
  });

  it("/yourlangcoach still follows the browser, and switching stays on the same address", () => {
    Object.defineProperty(window.navigator, "language", { configurable: true, get: () => "ru-RU" });
    open("/yourlangcoach");
    expect(h1()).toBe(headline("ru"));
    pick("עברית");
    expect(h1()).toBe(headline("he"));
    expect(window.location.pathname).toBe("/yourlangcoach");
  });
});
