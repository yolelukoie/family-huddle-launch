// Addresses of the Yuston landing and the title / description of its language addresses.
// Used by the page and, through prerender.ts, by the build's static HTML.
import type { YlcLang } from "@/lib/yourlangcoach/i18n";
import { homeHe, homeRu } from "@/lib/yourlangcoach/homeTranslations";

export const landingPath = (lang: YlcLang) => (lang === "en" ? "/yourlangcoach" : `/yourlangcoach/${lang}`);

/** /ru and /he are titled with the page's own headline and opening paragraph. */
export const landingMeta = (lang: "ru" | "he") => {
  const { titleA, titleB, titleC, subtitle } = (lang === "ru" ? homeRu : homeHe).hero;
  return { title: `${titleA}${titleB}${titleC}`, description: subtitle.replace(/\s+/g, " ") };
};
