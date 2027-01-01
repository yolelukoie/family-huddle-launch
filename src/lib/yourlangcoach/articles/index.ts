// Registry of the site's articles. One Markdown file per language per article, <slug>.<lang>.md, next to
// this file; the routes, the static HTML, hreflang, the sitemap and the footer link all follow from here.
// A language with no entry in `versions` has no page.
import type { YlcLang } from "@/lib/yourlangcoach/i18n";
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
    published: "2027-01-02",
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
