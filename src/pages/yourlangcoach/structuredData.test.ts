// JSON-LD in the static HTML, and the IndexNow payload.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/lib/yourlangcoach/articles";
import { ANDROID_URL, IPHONE_URL, SITE_URL } from "@/lib/yourlangcoach/content";
import { renderArticleListPages, renderArticlePages, renderLandingPages } from "@/lib/yourlangcoach/prerender";
import { ORGANIZATION } from "@/lib/yourlangcoach/structuredData";
import { buildSitemap, transformHtml, withArticles, withLandings } from "../../../scripts/generate-social-pages.mjs";
import { buildPayload, findKey } from "../../../scripts/indexnow.mjs";

const TEMPLATE = '<!doctype html><html lang="en"><head></head><body><div id="root"></div></body></html>';
const pages = [...withLandings(renderLandingPages()), ...withArticles([...renderArticleListPages(), ...renderArticlePages()])];
const built = (path: string) =>
  new DOMParser().parseFromString(transformHtml(TEMPLATE, pages.find((page) => page.path === path)!), "text/html");
const jsonLd = (doc: Document) =>
  Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), (script) => JSON.parse(script.textContent!));

describe.each([
  ["en", "/yourlangcoach"],
  ["ru", "/yourlangcoach/ru"],
  ["he", "/yourlangcoach/he"],
])("%s landing", (lang, path) => {
  const doc = built(path);
  const [data, ...others] = jsonLd(doc);
  const [organization, app] = data["@graph"];

  it("names the organization and the app, with the page's own address and description", () => {
    expect(others).toEqual([]);
    expect(organization).toEqual(ORGANIZATION);
    expect(app).toMatchObject({
      "@type": "MobileApplication",
      name: "Yuston",
      url: `${SITE_URL}${path}`,
      description: doc.querySelector('meta[name="description"]')!.getAttribute("content"),
      inLanguage: lang,
      applicationCategory: "EducationalApplication",
      operatingSystem: "iOS, Android",
      installUrl: [IPHONE_URL, ANDROID_URL],
      publisher: { "@id": ORGANIZATION["@id"] },
    });
    expect(app.sameAs).toEqual(["https://www.instagram.com/yuston.app/", IPHONE_URL, ANDROID_URL]);
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|review|award/i);
  });

  it("offers exactly the prices, periods and plan names the page shows", () => {
    const cards = Array.from(doc.querySelectorAll("#ylc-prerender #pricing h3"), (heading) => {
      const card = heading.parentElement!;
      const [price, period] = Array.from(card.querySelectorAll('[dir="ltr"] > span'), (span) => span.textContent!);
      return { name: heading.textContent, price, yearly: /year|год|שנה/.test(period) };
    });
    expect(cards).toHaveLength(3);
    expect(
      app.offers.map((offer: { name: string; price: string; priceSpecification: { unitCode: string } }) => ({
        name: offer.name,
        price: `US$${offer.price}`,
        yearly: offer.priceSpecification.unitCode === "ANN",
      })),
    ).toEqual(cards);
    for (const offer of app.offers) {
      expect(offer.priceCurrency).toBe("USD");
      expect(offer.priceSpecification.price).toBe(offer.price);
      expect(["MON", "ANN"]).toContain(offer.priceSpecification.unitCode);
    }
  });

  it("points at a logo file that the site has", () => {
    expect(() => readFileSync(`public${new URL(organization.logo).pathname}`)).not.toThrow();
    expect(app.image).toBe(organization.logo);
  });
});

describe.each(["ru", "en"] as const)("%s articles", (lang) => {
  const root = lang === "ru" ? "/yourlangcoach/ru/articles" : "/yourlangcoach/articles";
  const { slug } = ARTICLES[0];

  it("the article's publisher is the same organization", () => {
    const [article] = jsonLd(built(`${root}/${slug}`));
    expect(article.publisher).toEqual(ORGANIZATION);
  });

  it("the author is worded as in the byline", () => {
    const app = jsonLd(built(lang === "ru" ? "/yourlangcoach/ru" : "/yourlangcoach"))[0]["@graph"][1];
    expect(ARTICLES[0].versions[lang]!.markdown).toContain(`*${app.author.name}, ${app.author.jobTitle}, `);
  });

  it("the list page is an ItemList of the listed articles", () => {
    const doc = built(root);
    const [list] = jsonLd(doc);
    expect(list["@type"]).toBe("ItemList");
    expect(list.itemListElement.map((item: { name: string; url: string }) => [item.url, item.name])).toEqual(
      Array.from(doc.querySelectorAll("#ylc-prerender main h2 a"), (a) => [`${SITE_URL}${a.getAttribute("href")}`, a.textContent]),
    );
  });
});

describe("IndexNow", () => {
  const key = findKey();

  it("the key file holds its own name", () => {
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(readFileSync(`public/${key}.txt`, "utf8")).toBe(key);
  });

  it("sends every sitemap address with the key's location", () => {
    const payload = buildPayload(buildSitemap(["/yourlangcoach/articles"]), key);
    expect(payload.host).toBe("familyhuddletasks.com");
    expect(payload.keyLocation).toBe(`${SITE_URL}/${key}.txt`);
    expect(payload.urlList).toContain(`${SITE_URL}/yourlangcoach/articles`);
    expect(payload.urlList.every((url: string) => url.startsWith(`${SITE_URL}/`))).toBe(true);
  });
});
