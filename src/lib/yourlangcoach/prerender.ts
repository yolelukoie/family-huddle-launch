// Build-time entry: the landing as plain HTML in each language, for visitors that run no JavaScript.
// It renders the real page components, so the text cannot drift from what the page shows.
// Bundled and called by scripts/generate-social-pages.mjs; the app itself does not import it.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import YourLangCoachIndex from "@/pages/yourlangcoach/Index";
import { YLC_LANGS } from "@/lib/yourlangcoach/i18n";
import { landingMeta, landingPath } from "@/lib/yourlangcoach/landingMeta";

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
