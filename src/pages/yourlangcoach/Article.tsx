import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ArticleBody from "@/components/yourlangcoach/ArticleBody";
import YLCFooter from "@/components/yourlangcoach/YLCFooter";
import YLCHeader from "@/components/yourlangcoach/YLCHeader";
import { findArticlePage, type ArticlePage } from "@/lib/yourlangcoach/articles";
import { ANDROID_URL, IPHONE_URL, SITE_URL } from "@/lib/yourlangcoach/content";
import { YlcLangProvider, useYlcLang, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingPath } from "@/lib/yourlangcoach/landingMeta";
import { visitorStoreUrl } from "@/lib/yourlangcoach/visitorStore";

const ArticleContent = ({ page }: { page: ArticlePage }) => {
  const { t, dir } = useYlcLang();
  const h = t.home.hero;
  const android = { url: ANDROID_URL, label: h.downloadAndroid };
  const iphone = { url: IPHONE_URL, label: h.downloadIphone };
  const stores = visitorStoreUrl() === IPHONE_URL ? [iphone, android] : [android, iphone];
  const published = new Intl.DateTimeFormat(page.lang, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(page.published));

  return (
    <div dir={dir} className="ylc-theme min-h-screen flex flex-col">
      <YLCHeader landing={landingPath(page.lang)} />
      <main className="flex-1">
        <div className="container mx-auto px-5 sm:px-6 pt-8 sm:pt-14">
          <article className="max-w-[42rem] mx-auto">
            <p className="mb-3 text-sm text-muted-foreground">
              <time dateTime={page.published}>{published}</time>
            </p>
            <div className="ylc-prose ylc-article">
              <ArticleBody blocks={page.blocks} />
            </div>
          </article>
          <div className="max-w-[42rem] mx-auto mt-10 pt-8 border-t border-border flex flex-col sm:flex-row gap-3">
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
      </main>
      <YLCFooter home={landingPath(page.lang)} />
    </div>
  );
};

/** An article's address is in one language, like /yourlangcoach/ru. */
const YourLangCoachArticle = ({ slug, lang }: { slug: string; lang: YlcLang }) => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const page = findArticlePage(slug, lang)!;

  // The switcher opens this article in the picked language, or that language's landing if it has none
  const goToLang = (next: YlcLang) => {
    const query = new URLSearchParams(search);
    query.delete("lang");
    const pathname = findArticlePage(slug, next)?.path ?? landingPath(next);
    navigate({ pathname, search: query.toString() }, { replace: true });
  };

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const url = `${SITE_URL}${page.path}`;
    document.title = page.title;
    const setMeta = (name: string, content: string, attr: "name" | "property" = "name") => {
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    setMeta("description", page.description);
    setMeta("og:title", page.title, "property");
    setMeta("og:description", page.description, "property");
    setMeta("og:type", "article", "property");
    setMeta("og:site_name", "Yuston", "property");
    setMeta("og:url", url, "property");
    setMeta("twitter:title", page.title);
    setMeta("twitter:description", page.description);
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const touchIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (icon) icon.href = "/yourlangcoach/favicon.png";
    if (touchIcon) touchIcon.href = "/yourlangcoach/apple-touch-icon.png";
  }, [page]);

  return (
    <YlcLangProvider pathLang={lang} onPick={goToLang}>
      <ArticleContent page={page} />
    </YlcLangProvider>
  );
};

export default YourLangCoachArticle;
