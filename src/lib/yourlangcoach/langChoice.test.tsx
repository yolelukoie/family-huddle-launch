// Language order: ?lang= in the address, then the stored choice, then the page's default.
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { YlcLangProvider, browserYlcLang, useYlcLang } from "./i18n";

const seen: string[] = [];
const Probe = () => {
  const { lang, setLang } = useYlcLang();
  seen.push(lang);
  return <button onClick={() => setLang("he")}>{lang}</button>;
};
const setUrl = (search: string) => window.history.replaceState(null, "", `/yourlangcoach${search}`);
const setBrowser = (language: string) =>
  Object.defineProperty(window.navigator, "language", { configurable: true, get: () => language });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  seen.length = 0;
  window.localStorage.clear();
  setUrl("");
  Reflect.deleteProperty(window.navigator, "language");
});

describe("?lang= in the address", () => {
  it.each(["ru", "he", "en"])("%s wins over the stored choice and the default, from the first render", (lang) => {
    setUrl(`?utm_source=fb&lang=${lang}&fbclid=1`);
    window.localStorage.setItem("ylc-lang", lang === "he" ? "ru" : "he");
    render(<YlcLangProvider defaultLang={lang === "en" ? "ru" : "en"}><Probe /></YlcLangProvider>);
    expect(seen[0]).toBe(lang);
  });

  it.each(["?lang=xx", "?lang=", "?lang=toString"])("%s is ignored: stored choice, then default", (search) => {
    setUrl(search);
    window.localStorage.setItem("ylc-lang", "he");
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    expect(seen[0]).toBe("he");
    cleanup();
    seen.length = 0;
    window.localStorage.clear();
    render(<YlcLangProvider defaultLang="ru"><Probe /></YlcLangProvider>);
    expect(seen[0]).toBe("ru");
  });

  it("the visitor's own pick replaces it, so a reload keeps the pick and the other parameters", () => {
    setUrl("?utm_source=fb&lang=ru");
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    fireEvent.click(screen.getByRole("button"));
    expect(window.location.search).toBe("?utm_source=fb");
    cleanup();
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    expect(screen.getByText("he")).toBeTruthy();
  });

  it("works when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    setUrl("?lang=ru");
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    expect(seen[0]).toBe("ru");
  });
});

describe("browser language", () => {
  it.each([
    ["ru-RU", "ru"],
    ["ru", "ru"],
    ["he-IL", "he"],
    ["iw", "he"],
    ["en-US", "en"],
    ["fr-FR", "en"],
    ["", "en"],
  ])("%s gives %s", (browser, lang) => {
    setBrowser(browser);
    expect(browserYlcLang()).toBe(lang);
  });

  it("is used only by pages that ask for it: the plain provider stays English", () => {
    setBrowser("ru-RU");
    render(<YlcLangProvider><Probe /></YlcLangProvider>);
    expect(seen[0]).toBe("en");
  });
});
