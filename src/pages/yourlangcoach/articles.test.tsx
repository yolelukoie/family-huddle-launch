// Article pages: the whole text without JavaScript, search data, the language switcher and the ways in.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "@/App";
import { ARTICLES, ARTICLE_PAGES, findArticlePage } from "@/lib/yourlangcoach/articles";
import { faqFrom } from "@/lib/yourlangcoach/articles/markdown";
import { ANDROID_URL, IPHONE_URL, SITE_URL } from "@/lib/yourlangcoach/content";
import { articleAlternates, renderArticlePages, renderLandingPages } from "@/lib/yourlangcoach/prerender";
import { buildSitemap, transformHtml, withArticles } from "../../../scripts/generate-social-pages.mjs";

const SLUG = "how-to-learn-a-language";
const PATHS = { ru: `/yourlangcoach/ru/articles/${SLUG}`, en: `/yourlangcoach/articles/${SLUG}` } as const;
const LANDINGS = { ru: "/yourlangcoach/ru", en: "/yourlangcoach" } as const;
const LANGS = ["ru", "en"] as const;
const source = (lang: "ru" | "en") => ARTICLES[0].versions[lang]!;
const title = (lang: "ru" | "en") => findArticlePage(SLUG, lang)!.title;
const TEMPLATE = '<!doctype html><html lang="en"><head></head><body><div id="root"></div></body></html>';
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const words = (text: string) => text.split(/\s+/).filter(Boolean);

/** The source file as a reader sees it, without going through the site's own parser. */
const readable = (markdown: string) =>
  words(
    markdown
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/^#+ /gm, "")
      .replace(/^\|[-| ]+\|$/gm, "")
      .replace(/\|/g, " ")
      .replace(/\*/g, ""),
  );
/** The words of an element, block by block. */
const shown = (element: Element) =>
  words(Array.from(element.querySelectorAll("h1,h2,h3,p,th,td"), (node) => node.textContent).join(" "));

const open = (url: string) => {
  window.history.replaceState(null, "", url);
  return render(<App />);
};
const pick = (label: string) => fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: label }));
const footerLink = (name: string) => within(screen.getByRole("contentinfo")).queryByRole("link", { name });
const canonical = (doc: Document) => doc.querySelector('link[rel="canonical"]')?.getAttribute("href");

beforeEach(() => {
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  document.head.innerHTML = "";
});

describe.each(LANGS)("static HTML of the %s article", (lang) => {
  const pages = withArticles(renderArticlePages());
  const path = PATHS[lang];
  const doc = parse(transformHtml(TEMPLATE, pages.find((page) => page.path === path)!));
  const body = doc.querySelector("#ylc-prerender .ylc-article")!;
  const head = (selector: string) => doc.querySelector(selector)?.getAttribute("content");

  it("holds the whole source text, word for word", () => {
    expect(shown(body)).toEqual(readable(source(lang).markdown));
    expect(Array.from(body.querySelectorAll("a"), (a) => a.getAttribute("href"))).toEqual(
      Array.from(source(lang).markdown.matchAll(/\]\(([^)]+)\)/g), (match) => match[1]),
    );
  });

  it("is semantic HTML with a dated byline and the store buttons", () => {
    expect(body.querySelectorAll("h1")).toHaveLength(1);
    expect(body.querySelectorAll("h2").length).toBeGreaterThan(3);
    expect(body.querySelectorAll('thead th[scope="col"]')).toHaveLength(3);
    expect(body.querySelectorAll('tbody th[scope="row"]')).toHaveLength(5);
    expect(doc.querySelector("time")!.getAttribute("datetime")).toBe("2027-01-01");
    const links = Array.from(doc.querySelectorAll("main a.ylc-btn"), (a) => a.getAttribute("href"));
    expect(links).toEqual([ANDROID_URL, IPHONE_URL]);
    // Section links lead to the landing of the same language
    expect(doc.querySelector(`header a[href="${LANDINGS[lang]}#pricing"]`)).not.toBeNull();
  });

  it("has the title, description, canonical, og tags, language and hreflang both ways", () => {
    const heading = source(lang).markdown.split("\n")[0].replace("# ", "");
    expect(doc.title).toBe(heading);
    expect(head('meta[name="description"]')).toBe(source(lang).description);
    expect(canonical(doc)).toBe(`${SITE_URL}${path}`);
    expect(head('meta[property="og:type"]')).toBe("article");
    expect(head('meta[property="og:url"]')).toBe(`${SITE_URL}${path}`);
    expect(head('meta[property="og:title"]')).toBe(heading);
    expect(head('meta[property="og:locale"]')).toBe(lang === "ru" ? "ru_RU" : "en_US");
    expect(doc.documentElement.lang).toBe(lang);
    expect(
      Array.from(doc.querySelectorAll('link[rel="alternate"]'), (l) => [l.getAttribute("hreflang"), l.getAttribute("href")]),
    ).toEqual([
      ["ru", `${SITE_URL}${PATHS.ru}`],
      ["en", `${SITE_URL}${PATHS.en}`],
      ["x-default", `${SITE_URL}${PATHS.en}`],
    ]);
  });

  it("describes itself as an Article and its questions as a FAQPage", () => {
    const [article, faq] = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), (script) =>
      JSON.parse(script.textContent!),
    );
    expect(article).toMatchObject({
      "@type": "Article",
      headline: doc.title,
      inLanguage: lang,
      datePublished: "2027-01-01",
      author: { "@type": "Person", name: lang === "ru" ? "Яна" : "Yana" },
      publisher: { "@type": "Organization", name: "Yuston" },
    });
    // The questions section of the page itself, question for question
    const section = Array.from(body.querySelectorAll("p strong"), (strong) => strong.parentElement!);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(5);
    expect(
      faq.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => words(`${q.name} ${q.acceptedAnswer.text}`)),
    ).toEqual(section.map((p) => words(p.textContent!)));
  });

  it("is the same text React shows", () => {
    const staticText = doc.querySelector("#ylc-prerender .ylc-theme")!.textContent;
    open(path);
    expect(document.querySelector(".ylc-theme")!.textContent).toBe(staticText);
  });
});

describe("every article version", () => {
  it.each(ARTICLE_PAGES)("$path has a title, questions and no Markdown the parser does not know", (page) => {
    const { markdown } = ARTICLES.find((article) => article.slug === page.slug)!.versions[page.lang]!;
    expect(page.title).not.toBe("");
    expect(faqFrom(page.blocks).length).toBeGreaterThan(0);
    expect(markdown).not.toMatch(/^\s*([-+>] |\d+\. |```|#{4,} )/m);
  });

  it("an article in one language links only itself, with no x-default", () => {
    const ru = { lang: "ru", path: PATHS.ru } as const;
    expect(articleAlternates([ru])).toEqual([{ hreflang: "ru", href: `${SITE_URL}${PATHS.ru}` }]);
  });

  it("is in the sitemap", () => {
    const xml = buildSitemap(ARTICLE_PAGES.map((page) => page.path));
    for (const lang of LANGS) expect(xml).toContain(`<loc>${SITE_URL}${PATHS[lang]}</loc>`);
  });
});

describe("on the site", () => {
  it("the switcher moves between the two languages of the article and keeps the other parameters", () => {
    open(`${PATHS.ru}?utm_source=fb`);
    pick("English");
    expect(window.location.pathname + window.location.search).toBe(`${PATHS.en}?utm_source=fb`);
    expect(document.querySelector("h1")!.textContent).toBe(title("en"));
    expect(document.title).toBe(title("en"));
    expect(canonical(document)).toBe(`${SITE_URL}${PATHS.en}`);
    expect(document.documentElement.lang).toBe("en");
    pick("Русский");
    expect(window.location.pathname).toBe(PATHS.ru);
    expect(document.querySelector("h1")!.textContent).toBe(title("ru"));
  });

  it.each(LANGS)("from the %s article the Hebrew choice goes to the Hebrew landing", (lang) => {
    open(PATHS[lang]);
    pick("עברית");
    expect(window.location.pathname).toBe("/yourlangcoach/he");
    expect(window.localStorage.getItem("ylc-lang")).toBe("he");
  });

  it.each(LANGS)("the %s landing's footer links to the article in its language, in the static HTML too", (lang) => {
    const landing = renderLandingPages().find((page) => page.lang === lang)!;
    const links = parse(landing.html).querySelectorAll('footer a[href*="/articles/"]');
    expect(Array.from(links, (a) => [a.getAttribute("href"), a.textContent])).toEqual([[PATHS[lang], title(lang)]]);
    window.localStorage.setItem("ylc-lang", lang);
    open(LANDINGS[lang]);
    fireEvent.click(footerLink(title(lang))!);
    expect(window.location.pathname).toBe(PATHS[lang]);
    expect(document.title).toBe(title(lang));
  });

  it("the Hebrew landing has no article link, and there is no Hebrew address", () => {
    open("/yourlangcoach/he");
    expect(screen.getByRole("contentinfo").querySelector('a[href*="/articles/"]')).toBeNull();
    expect(ARTICLE_PAGES.map((page) => page.path)).toEqual([PATHS.ru, PATHS.en]);
  });
});
