// Landing page: language of the first screen and the store buttons per device.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import YourLangCoachIndex from "./Index";
import { ANDROID_URL, IPHONE_URL } from "@/lib/yourlangcoach/content";
import { homeEn, homeHe, homeRu } from "@/lib/yourlangcoach/homeTranslations";

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0.0",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};
const setNavigator = (key: "userAgent" | "language", value: string) =>
  Object.defineProperty(window.navigator, key, { configurable: true, get: () => value });

const open = (search = "") => {
  window.history.replaceState(null, "", `/yourlangcoach${search}`);
  render(<MemoryRouter><YourLangCoachIndex /></MemoryRouter>);
};
const heroStores = () =>
  Array.from(document.querySelectorAll<HTMLAnchorElement>(".ylc-hero a"))
    .map((a) => a.getAttribute("href"))
    .filter((href) => href === ANDROID_URL || href === IPHONE_URL);
const title = () => document.querySelector("h1")!.textContent;

beforeEach(() => {
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  Reflect.deleteProperty(window.navigator, "userAgent");
  Reflect.deleteProperty(window.navigator, "language");
});

describe("landing language", () => {
  it("?lang=ru opens in Russian in an English browser", () => {
    setNavigator("language", "en-US");
    open("?lang=ru");
    expect(title()).toContain(homeRu.hero.titleB);
  });

  it("without a parameter: the stored choice, then the browser language", () => {
    setNavigator("language", "ru-RU");
    open();
    expect(title()).toContain(homeRu.hero.titleB);
    cleanup();
    window.localStorage.setItem("ylc-lang", "he");
    open();
    expect(title()).toContain(homeHe.hero.titleB);
    cleanup();
    window.localStorage.clear();
    setNavigator("language", "fr-FR");
    open();
    expect(title()).toContain(homeEn.hero.titleB);
  });
});

describe("store buttons", () => {
  const headerLink = () => within(screen.getByRole("banner")).queryByRole("link", { name: "Download" });

  it("iPhone: App Store first, the header button opens the App Store", () => {
    setNavigator("userAgent", UA.iphone);
    open("?lang=en");
    expect(heroStores()).toEqual([IPHONE_URL, ANDROID_URL]);
    expect(headerLink()?.getAttribute("href")).toBe(IPHONE_URL);
  });

  it("Android: Google Play first, the header button opens Google Play", () => {
    setNavigator("userAgent", UA.android);
    open("?lang=en");
    expect(heroStores()).toEqual([ANDROID_URL, IPHONE_URL]);
    expect(headerLink()?.getAttribute("href")).toBe(ANDROID_URL);
  });

  it("computer: the header button stays a menu", () => {
    setNavigator("userAgent", UA.windows);
    open("?lang=en");
    expect(heroStores()).toEqual([ANDROID_URL, IPHONE_URL]);
    expect(headerLink()).toBeNull();
    expect(screen.getByRole("button", { name: "Download Yuston" }).getAttribute("aria-haspopup")).toBe("menu");
  });
});
