import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import YLCHeader from "@/components/yourlangcoach/YLCHeader";
import YLCFooter from "@/components/yourlangcoach/YLCFooter";
import YLCHero from "@/components/yourlangcoach/YLCHero";
import YLCStory from "@/components/yourlangcoach/YLCStory";
import YLCSystem from "@/components/yourlangcoach/YLCSystem";
import YLCFinalCta from "@/components/yourlangcoach/YLCFinalCta";
import YLCFeatures from "@/components/yourlangcoach/YLCFeatures";
import YLCPricing from "@/components/yourlangcoach/YLCPricing";
import FamilyHuddlePromo from "@/components/yourlangcoach/FamilyHuddlePromo";
import { YLC_LANGS, YlcLangProvider, browserYlcLang, useYlcLang, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { SITE_URL } from "@/lib/yourlangcoach/content";
import { landingMeta, landingPath } from "@/lib/yourlangcoach/landingMeta";

const META_DESCRIPTION =
  "Yuston turns the words you meet in real life into language you can actually use: save a word in one tap, review it with spaced repetition, and practice it with AI.";

const YourLangCoachContent = () => {
  const { dir } = useYlcLang();

  return (
    <div dir={dir} className="ylc-theme min-h-screen flex flex-col">
      <YLCHeader tabs />
      <main className="flex-1">
        <YLCHero />
        <YLCStory />
        <YLCSystem />
        <YLCFeatures />
        <YLCPricing />
        <YLCFinalCta />
        <FamilyHuddlePromo />
      </main>
      <YLCFooter showArticles />
    </div>
  );
};

/** pathLang is set on the language addresses (/yourlangcoach/ru, /he); without it the browser decides. */
const YourLangCoachIndex = ({ pathLang }: { pathLang?: YlcLang }) => {
  const navigate = useNavigate();
  const { search, hash } = useLocation();

  // On a language address the switcher moves to the picked language's address
  const goToLang = (next: YlcLang) => {
    const query = new URLSearchParams(search);
    query.delete("lang");
    navigate({ pathname: landingPath(next), search: query.toString(), hash }, { replace: true });
  };

  // The static /ru and /he pages carry <html dir>: keep it true there and drop it on leaving
  useEffect(() => {
    if (!pathLang) return;
    const root = document.documentElement;
    root.dir = YLC_LANGS.find((option) => option.code === pathLang)!.dir;
    return () => root.removeAttribute("dir");
  }, [pathLang]);

  useLayoutEffect(() => {
    // An address with a section (#pricing, as the article's header links have) opens at that section
    const section = document.getElementById(window.location.hash.slice(1));
    const toStart = () => (section ? section.scrollIntoView?.() : window.scrollTo(0, 0));
    if (!section) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    toStart();

    const frame = window.requestAnimationFrame(toStart);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const own = pathLang && pathLang !== "en" ? landingMeta(pathLang) : null;
    const description = own?.description ?? META_DESCRIPTION;
    const url = `${SITE_URL}${landingPath(pathLang ?? "en")}`;
    document.title = own?.title ?? "Yuston — Learn words. Use them in conversation.";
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
    setMeta("og:title", document.title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:site_name", "Yuston", "property");
    setMeta("og:url", url, "property");
    setMeta("twitter:title", document.title);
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
  }, [pathLang]);

  return (
    <YlcLangProvider defaultLang={browserYlcLang()} pathLang={pathLang} onPick={pathLang ? goToLang : undefined}>
      <YourLangCoachContent />
    </YlcLangProvider>
  );
};

export default YourLangCoachIndex;
