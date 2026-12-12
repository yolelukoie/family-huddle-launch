// Owner copy for the blogger discount link (plan analyst-blogger-discount-link-site-2026-12-05): the static page and
// its link preview are in Russian; only the desktop page may default to Russian, every other page stays English.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { YlcLangProvider, useYlcLang } from "./i18n";

const html = readFileSync(resolve(__dirname, "../../../public/yourlangcoach/d/index.html"), "utf8");
const metaContent = (attr: string, name: string) =>
  html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("W1 static page text is Russian", () => {
  it("has lang=ru, a Russian title with Yuston, and Russian preview tags", () => {
    expect(html).toContain('<html lang="ru">');
    expect(html).toMatch(/<title>Yuston: −30% на первые 2 месяца \| Yuston<\/title>/);
    expect(metaContent("name", "description")).toMatch(/^Промокод на Yuston/);
    for (const [attr, name] of [
      ["property", "og:title"],
      ["property", "og:description"],
      ["name", "twitter:title"],
      ["name", "twitter:description"],
    ]) {
      expect(metaContent(attr, name), name).toMatch(/[А-Яа-я]/);
    }
    expect(metaContent("property", "og:title")).toBe("Yuston: −30% на первые 2 месяца");
  });

  it("shows the Russian redirect line and Continue link, no English leftovers", () => {
    expect(html).toContain("Открываем магазин приложений…");
    expect(html).toMatch(/<a id="continue" href="\/yourlangcoach">Продолжить<\/a>/);
    expect(html).not.toMatch(/Taking you|>Continue</);
  });

  it("does not use the old product name", () => {
    expect(html).not.toMatch(/YourLangCoach/);
  });
});

describe("W3 language default", () => {
  const Probe = () => <span>{useYlcLang().lang}</span>;

  it("YlcLangProvider without defaultLang is still English (other pages unchanged)", () => {
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    expect(screen.getByText("en")).toBeTruthy();
  });

  it("defaultLang applies only when nothing is stored", () => {
    render(<YlcLangProvider defaultLang="ru"><Probe /></YlcLangProvider>);
    expect(screen.getByText("ru")).toBeTruthy();
    cleanup();
    window.localStorage.setItem("ylc-lang", "he");
    render(<YlcLangProvider defaultLang="ru"><Probe /></YlcLangProvider>);
    expect(screen.getByText("he")).toBeTruthy();
  });

  it("ignores a garbage stored value and falls back to defaultLang", () => {
    window.localStorage.setItem("ylc-lang", "xx");
    render(<YlcLangProvider defaultLang="ru"><Probe /></YlcLangProvider>);
    expect(screen.getByText("ru")).toBeTruthy();
  });
});
