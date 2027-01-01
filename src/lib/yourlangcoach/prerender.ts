// Build-time entry: the landing in each language, the article lists and every article as plain HTML, for
// visitors that run no JavaScript. It renders the real page components, so the text cannot drift from what
// the page shows.
// Bundled and called by scripts/generate-social-pages.mjs; the app itself does not import it.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import YourLangCoachArticle from "@/pages/yourlangcoach/Article";
import YourLangCoachArticles from "@/pages/yourlangcoach/Articles";
import YourLangCoachIndex from "@/pages/yourlangcoach/Index";
import {
  ARTICLE_LANGS,
  ARTICLE_PAGES,
  articleListMeta,
  articleListPath,
  articlesOf,
} from "@/lib/yourlangcoach/articles";
import { SITE_URL } from "@/lib/yourlangcoach/content";
import { YLC_LANGS, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingMeta, landingPath } from "@/lib/yourlangcoach/landingMeta";
import {
  articleListStructuredData,
  articleStructuredData,
  landingStructuredData,
} from "@/lib/yourlangcoach/structuredData";

/** hreflang links between the languages an article exists in; x-default once there is an English one. */
export const articleAlternates = (versions: { lang: YlcLang; path: string }[]) => {
  const english = versions.find((version) => version.lang === "en");
  return [
    ...versions.map(({ lang, path }) => ({ hreflang: lang as string, href: `${SITE_URL}${path}` })),
    ...(english && versions.length > 1 ? [{ hreflang: "x-default", href: `${SITE_URL}${english.path}` }] : []),
  ];
};

const dirOf = (lang: YlcLang) => YLC_LANGS.find((option) => option.code === lang)!.dir;

export const renderArticleListPages = () => {
  const lists = ARTICLE_LANGS.map((lang) => ({ lang, path: articleListPath(lang) }));
  return lists.map(({ lang, path }) => ({
    lang,
    dir: dirOf(lang),
    path,
    ...articleListMeta(lang),
    alternates: articleAlternates(lists),
    jsonLd: articleListStructuredData(articlesOf(lang)),
    html: renderToStaticMarkup(
      createElement(StaticRouter, { location: path }, createElement(YourLangCoachArticles, { lang })),
    ),
  }));
};

export const renderArticlePages = () =>
  ARTICLE_PAGES.map((page) => ({
    lang: page.lang,
    dir: dirOf(page.lang),
    path: page.path,
    title: page.title,
    description: page.description,
    published: page.published,
    ogType: "article",
    alternates: articleAlternates(ARTICLE_PAGES.filter((other) => other.slug === page.slug)),
    jsonLd: articleStructuredData(page),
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
    // The build passes the page's own meta description
    structuredData: (description: string) => landingStructuredData(code, description),
    html: renderToStaticMarkup(
      createElement(StaticRouter, { location: landingPath(code) }, createElement(YourLangCoachIndex, { pathLang: code })),
    ),
  }));
