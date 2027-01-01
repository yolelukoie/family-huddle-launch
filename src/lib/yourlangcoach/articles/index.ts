// Registry of the site's articles. One Markdown file per language per article, <slug>.<lang>.md, next to
// this file; the routes, the list pages, the static HTML, hreflang, the sitemap and the Articles tab all
// follow from here. A language with no entry in `versions` has no page.
import { ylcDict, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingPath } from "@/lib/yourlangcoach/landingMeta";
import { parseMarkdown, plainText, type Block } from "./markdown";
import howToLearnEn from "./how-to-learn-a-language.en.md?raw";
import howToLearnRu from "./how-to-learn-a-language.ru.md?raw";

export type Article = {
  slug: string;
  /** YYYY-MM-DD */
  published: string;
  /** description: the search description of that language */
  versions: Partial<Record<YlcLang, { markdown: string; description: string }>>;
};

export const ARTICLES: Article[] = [
  {
    slug: "how-to-learn-a-language",
    published: "2027-01-01",
    versions: {
      ru: {
        markdown: howToLearnRu,
        description:
          "Чем учить язык: курс, репетитор, ChatGPT, карточки или Yuston, где слова из твоей жизни, повторение и разговор собраны в одну систему. Рассказывает нейробиолог и языковой коуч.",
      },
      en: {
        markdown: howToLearnEn,
        description:
          "Start with the words you heard today. A neuroscientist and language coach compares courses, tutors, ChatGPT, flashcards and her own app, Yuston.",
      },
    },
  },
];

export const articlePath = (slug: string, lang: YlcLang) => `${landingPath(lang)}/articles/${slug}`;

export type ArticlePage = {
  slug: string;
  lang: YlcLang;
  path: string;
  published: string;
  title: string;
  description: string;
  blocks: Block[];
};

/** One page per article and language; the title is the article's own h1. */
export const ARTICLE_PAGES: ArticlePage[] = ARTICLES.flatMap(({ slug, published, versions }) =>
  (Object.keys(versions) as YlcLang[]).map((lang) => {
    const { markdown, description } = versions[lang]!;
    const blocks = parseMarkdown(markdown);
    const heading = blocks.find((block) => block.type === "heading" && block.level === 1);
    const title = heading?.type === "heading" ? plainText(heading.content) : "";
    return { slug, lang, path: articlePath(slug, lang), published, title, description, blocks };
  }),
);

export const findArticlePage = (slug: string, lang: YlcLang) =>
  ARTICLE_PAGES.find((page) => page.slug === slug && page.lang === lang);

export const newestFirst = <T extends { published: string }>(pages: T[]) =>
  [...pages].sort((a, b) => b.published.localeCompare(a.published));

export const articlesOf = (lang: YlcLang) => newestFirst(ARTICLE_PAGES.filter((page) => page.lang === lang));

/** The languages that have articles, and so a list page and an Articles tab. */
export const ARTICLE_LANGS = [...new Set(ARTICLE_PAGES.map((page) => page.lang))];

export const articleListPath = (lang: YlcLang) => `${landingPath(lang)}/articles`;

export const findArticleListPath = (lang: YlcLang) =>
  ARTICLE_LANGS.includes(lang) ? articleListPath(lang) : undefined;

/** The list page's title and description: the tab's label and the listed titles. */
export const articleListMeta = (lang: YlcLang) => {
  const label = ylcDict(lang).nav.articles;
  return {
    title: `${label} | Yuston`,
    description: [label, ...articlesOf(lang).map((page) => page.title)].join(" · "),
  };
};

export const formatArticleDate = (published: string, lang: YlcLang) =>
  new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(published),
  );
