// Build-time entry: the landing in each language and every article as plain HTML, for visitors that run
// no JavaScript. It renders the real page components, so the text cannot drift from what the page shows.
// Bundled and called by scripts/generate-social-pages.mjs; the app itself does not import it.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import YourLangCoachArticle from "@/pages/yourlangcoach/Article";
import YourLangCoachIndex from "@/pages/yourlangcoach/Index";
import { ARTICLE_PAGES, type ArticlePage } from "@/lib/yourlangcoach/articles";
import { faqFrom } from "@/lib/yourlangcoach/articles/markdown";
import { SITE_URL } from "@/lib/yourlangcoach/content";
import { YLC_LANGS, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingMeta, landingPath } from "@/lib/yourlangcoach/landingMeta";

// First name only
const AUTHOR: Record<YlcLang, string> = { en: "Yana", ru: "Яна", he: "יאנה" };

/** hreflang links between the languages an article exists in; x-default once there is an English one. */
export const articleAlternates = (versions: { lang: YlcLang; path: string }[]) => {
  const english = versions.find((version) => version.lang === "en");
  return [
    ...versions.map(({ lang, path }) => ({ hreflang: lang as string, href: `${SITE_URL}${path}` })),
    ...(english && versions.length > 1 ? [{ hreflang: "x-default", href: `${SITE_URL}${english.path}` }] : []),
  ];
};

const structuredData = ({ lang, path, title, description, published, blocks }: ArticlePage) => {
  const faq = faqFrom(blocks);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      inLanguage: lang,
      datePublished: published,
      author: { "@type": "Person", name: AUTHOR[lang] },
      publisher: { "@type": "Organization", name: "Yuston", url: `${SITE_URL}/yourlangcoach` },
      image: `${SITE_URL}/yourlangcoach/og-image.png`,
      mainEntityOfPage: `${SITE_URL}${path}`,
    },
    ...(faq.length === 0
      ? []
      : [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: lang,
            mainEntity: faq.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
        ]),
  ];
};

export const renderArticlePages = () =>
  ARTICLE_PAGES.map((page) => ({
    lang: page.lang,
    dir: YLC_LANGS.find((option) => option.code === page.lang)!.dir,
    path: page.path,
    title: page.title,
    description: page.description,
    published: page.published,
    alternates: articleAlternates(ARTICLE_PAGES.filter((other) => other.slug === page.slug)),
    jsonLd: structuredData(page),
    html: renderToStaticMarkup(
      createElement(
        StaticRouter,
        { location: page.path },
        createElement(YourLangCoachArticle, { slug: page.slug, lang: page.lang }),
      ),
    ),
  }));

export const renderLandingPages = () =>
  YLC_LANGS.map(({ code, dir }) => ({
    lang: code,
    dir,
    path: landingPath(code),
    ...(code === "en" ? {} : landingMeta(code)),
    html: renderToStaticMarkup(
      createElement(StaticRouter, { location: landingPath(code) }, createElement(YourLangCoachIndex, { pathLang: code })),
    ),
  }));
