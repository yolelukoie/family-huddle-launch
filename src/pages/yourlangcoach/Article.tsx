import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import ArticleBody from "@/components/yourlangcoach/ArticleBody";
import YLCArticlesShell from "@/components/yourlangcoach/YLCArticlesShell";
import { articleListPath, findArticlePage, formatArticleDate, type ArticlePage } from "@/lib/yourlangcoach/articles";
import { ANDROID_URL, IPHONE_URL } from "@/lib/yourlangcoach/content";
import { useYlcLang, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { visitorStoreUrl } from "@/lib/yourlangcoach/visitorStore";

const ArticleContent = ({ page }: { page: ArticlePage }) => {
  const { t } = useYlcLang();
  const h = t.home.hero;
  const android = { url: ANDROID_URL, label: h.downloadAndroid };
  const iphone = { url: IPHONE_URL, label: h.downloadIphone };
  const stores = visitorStoreUrl() === IPHONE_URL ? [iphone, android] : [android, iphone];

  return (
    <div className="container mx-auto px-5 sm:px-6 pt-6 sm:pt-12">
      <div className="max-w-[42rem] mx-auto">
        <Link
          to={articleListPath(page.lang)}
          className="inline-flex items-center gap-2 mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.nav.articles}
        </Link>
        <article>
          <p className="mb-3 text-sm text-muted-foreground">
            <time dateTime={page.published}>{formatArticleDate(page.published, page.lang)}</time>
          </p>
          <div className="ylc-prose ylc-article">
            <ArticleBody blocks={page.blocks} />
          </div>
        </article>
        <div className="mt-10 pt-8 border-t border-border flex flex-col sm:flex-row gap-3">
          {stores.map((store) => (
            <a
              key={store.url}
              href={store.url}
              className="ylc-btn ylc-btn-primary px-7 py-3.5 rounded-xl text-base font-medium"
            >
              {store.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

/** An article's address is in one language, like /yourlangcoach/ru. */
const YourLangCoachArticle = ({ slug, lang }: { slug: string; lang: YlcLang }) => {
  const page = findArticlePage(slug, lang)!;

  return (
    <YLCArticlesShell
      lang={lang}
      path={page.path}
      title={page.title}
      description={page.description}
      type="article"
      pathIn={(next) => findArticlePage(slug, next)?.path}
    >
      <ArticleContent page={page} />
    </YLCArticlesShell>
  );
};

export default YourLangCoachArticle;
