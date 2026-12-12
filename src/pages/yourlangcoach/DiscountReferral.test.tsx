// Blogger discount page on a computer (plan analyst-blogger-discount-link-site-2026-12-05, W3).
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DiscountReferral from "./DiscountReferral";
import { appleOfferCodeUrl, playDiscountUrl } from "@/lib/yourlangcoach/discountLink";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/yourlangcoach/d/:code" element={<DiscountReferral />} />
        <Route path="/yourlangcoach" element={<div>YLC-HOME-MARKER</div>} />
      </Routes>
    </MemoryRouter>,
  );

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("DiscountReferral", () => {
  it("shows the code and both store links", () => {
    renderAt("/yourlangcoach/d/anna-30");
    expect(screen.getByText("ANNA30")).toBeTruthy();
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toContain(appleOfferCodeUrl("ANNA30"));
    expect(hrefs).toContain(playDiscountUrl("ANNA30"));
  });

  it("copies the code", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    renderAt("/yourlangcoach/d/anna-30");
    fireEvent.click(screen.getByRole("button", { name: /Скопировать код/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("ANNA30"));
    await screen.findByText("Скопировано");
  });

  it("sends a short code to the Yuston page", () => {
    renderAt("/yourlangcoach/d/ab");
    expect(screen.getByText("YLC-HOME-MARKER")).toBeTruthy();
  });

  it("opens in Russian when the visitor has not picked a language", () => {
    renderAt("/yourlangcoach/d/anna-30");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("−30% на первые 2 месяца Premium");
  });

  it("keeps a language the visitor already picked", () => {
    window.localStorage.setItem("ylc-lang", "en");
    renderAt("/yourlangcoach/d/anna-30");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("30% off your first 2 months of Premium");
  });

  it("renders Hebrew right to left", () => {
    window.localStorage.setItem("ylc-lang", "he");
    const { container } = renderAt("/yourlangcoach/d/anna-30");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Premium");
    expect(container.querySelector("[dir='rtl']")).toBeTruthy();
  });
});
