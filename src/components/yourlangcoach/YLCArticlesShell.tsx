// The frame of an article and of the article list: one address per language, header, footer and head tags.
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import YLCFooter from "@/components/yourlangcoach/YLCFooter";
import YLCHeader from "@/components/yourlangcoach/YLCHeader";
import { SITE_URL } from "@/lib/yourlangcoach/content";
import { YlcLangProvider, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingPath } from "@/lib/yourlangcoach/landingMeta";

interface Props {
  lang: YlcLang;
  path: string;
  title: string;
  description: string;
  type: "article" | "website";
  /** The same page in another language, if there is one */
  pathIn: (lang: YlcLang) => string | undefined;
  children: ReactNode;
}

const YLCArticlesShell = ({ lang, path, title, description, type, pathIn, children }: Props) => {
  const navigate = useNavigate();
  const { search } = useLocation();

  // The switcher opens this page in the picked language, or that language's landing if there is none
  const goToLang = (next: YlcLang) => {
    const query = new URLSearchParams(search);
    query.delete("lang");
    navigate({ pathname: pathIn(next) ?? landingPath(next), search: query.toString() }, { replace: true });
  };

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    document.title = title;
    const setMeta = (name: string, content: string, attr: "name" | "property" = "name") => {
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    setMeta("description", description);
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", type, "property");
    setMeta("og:site_name", "Yuston", "property");
    setMeta("og:url", url, "property");
    setMeta("twitter:title", title);
    setMeta("twitter:description", description);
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
  }, [path, title, description, type]);

  // Only English and Russian have these pages, so the direction is always left to right
  return (
    <YlcLangProvider pathLang={lang} onPick={goToLang}>
      <div dir="ltr" className="ylc-theme min-h-screen flex flex-col">
        <YLCHeader landing={landingPath(lang)} tabs />
        <main className="flex-1">{children}</main>
        <YLCFooter home={landingPath(lang)} />
      </div>
    </YlcLangProvider>
  );
};

export default YLCArticlesShell;
