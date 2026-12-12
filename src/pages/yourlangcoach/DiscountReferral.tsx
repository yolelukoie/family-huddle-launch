import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Apple, Check, Copy, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import YLCFooter from "@/components/yourlangcoach/YLCFooter";
import LanguageSwitcher from "@/components/yourlangcoach/LanguageSwitcher";
import ThemeToggle from "@/components/yourlangcoach/ThemeToggle";
import { YlcLangProvider, useYlcLang } from "@/lib/yourlangcoach/i18n";
import ylcLogo from "@/assets/yuston-icon.png";
import { appleOfferCodeUrl, cleanDiscountCode, playDiscountUrl } from "@/lib/yourlangcoach/discountLink";

// A blogger's discount link on a computer (plan analyst-blogger-discount-link-site-2026-12-05, W3). Phones never get
// here from the shared link: public/yourlangcoach/d/index.html sends them straight to their store.
const DiscountReferralContent = () => {
  const { t, dir } = useYlcLang();
  const tr = t.discount;
  const { code = "" } = useParams();
  const cleanCode = cleanDiscountCode(code);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = tr.docTitle;
  }, [tr.docTitle]);

  if (!cleanCode) return <Navigate to="/yourlangcoach" replace />;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — the code is still on screen
    }
  };

  return (
    <div dir={dir} className="ylc-theme tpp-theme min-h-screen bg-background text-foreground">
      <header className="ylc-header sticky top-0 z-50 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/yourlangcoach" className="flex items-center gap-2.5">
            <img src={ylcLogo} alt="Yuston logo" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-display text-sm font-semibold sm:text-base">Yuston</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="container px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="ylc-eyebrow">{tr.eyebrow}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-5xl">{tr.title}</h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">{tr.text}</p>

          <div className="mx-auto mt-8 w-fit max-w-full rounded-2xl border border-border bg-card/60 px-6 py-6 sm:px-10">
            <p className="text-sm text-muted-foreground">{tr.codeLabel}</p>
            <p dir="ltr" className="mt-1 break-all font-display text-3xl font-semibold tracking-[0.2em] text-primary sm:text-4xl">
              {cleanCode}
            </p>
            <Button onClick={copyCode} variant="secondary" className="mt-4 rounded-lg">
              {copied ? <><Check /> {t.invite.copied}</> : <><Copy /> {t.invite.copyCode}</>}
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">{tr.codeHint}</p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="rounded-lg">
              <a href={playDiscountUrl(cleanCode)} target="_blank" rel="noopener noreferrer">
                <Smartphone /> {tr.googlePlay}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-lg">
              <a href={appleOfferCodeUrl(cleanCode)} target="_blank" rel="noopener noreferrer">
                <Apple /> {tr.appStore}
              </a>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{tr.storeNote}</p>
        </div>
      </main>

      <YLCFooter />
    </div>
  );
};

const DiscountReferral = () => (
  <YlcLangProvider defaultLang="ru">
    <DiscountReferralContent />
  </YlcLangProvider>
);

export default DiscountReferral;
