import { Link } from "react-router-dom";
import YLCArticlesShell from "@/components/yourlangcoach/YLCArticlesShell";
import {
  articleListMeta,
  articleListPath,
  articlesOf,
  findArticleListPath,
  formatArticleDate,
} from "@/lib/yourlangcoach/articles";
import { useYlcLang, type YlcLang } from "@/lib/yourlangcoach/i18n";

const ArticleList = ({ lang }: { lang: YlcLang }) => {
  const { t } = useYlcLang();

  return (
    <div className="container mx-auto px-5 sm:px-6 pt-8 sm:pt-14">
      <div className="max-w-[42rem] mx-auto">
        <h1 className="font-display font-semibold text-3xl sm:text-4xl tracking-tight text-foreground mb-6 sm:mb-8">
          {t.nav.articles}
        </h1>
        <ul className="border-t border-border">
          {articlesOf(lang).map((page) => (
            <li key={page.path} className="py-6 sm:py-8 border-b border-border">
              <p className="text-sm text-muted-foreground">
                <time dateTime={page.published}>{formatArticleDate(page.published, lang)}</time>
              </p>
              <h2 className="mt-2 font-display font-semibold text-xl sm:text-2xl leading-snug text-foreground text-balance">
                <Link to={page.path} className="hover:text-primary transition-colors">
                  {page.title}
                </Link>
              </h2>
              <p className="mt-2 leading-relaxed text-[hsl(var(--ylc-ink-2))]">{page.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/** /yourlangcoach/articles and /yourlangcoach/ru/articles: every article of one language, newest first. */
const YourLangCoachArticles = ({ lang }: { lang: YlcLang }) => (
  <YLCArticlesShell
    lang={lang}
    path={articleListPath(lang)}
    {...articleListMeta(lang)}
    type="website"
    pathIn={findArticleListPath}
  >
    <ArticleList lang={lang} />
  </YLCArticlesShell>
);

export default YourLangCoachArticles;
