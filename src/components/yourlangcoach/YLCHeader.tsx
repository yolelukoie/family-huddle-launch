import { useEffect } from "react";
import { ensureYlcFonts } from "@/lib/yourlangcoach/fonts";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { ANDROID_URL, IPHONE_URL, YUSTON_URL } from "@/lib/yourlangcoach/content";
import { useYlcLang } from "@/lib/yourlangcoach/i18n";
import { visitorStoreUrl } from "@/lib/yourlangcoach/visitorStore";
import LanguageSwitcher from "@/components/yourlangcoach/LanguageSwitcher";
import ThemeToggle from "@/components/yourlangcoach/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ylcLogo from "@/assets/yuston-icon.png";

/** Header of the legal pages: the logo and the section links lead to the landing at yuston.app. */
const YLCHeader = () => {
  const { t } = useYlcLang();
  useEffect(ensureYlcFonts, []);
  const storeUrl = visitorStoreUrl();

  const links = (
    <>
      <a href={`${YUSTON_URL}/#how-it-works`} className="py-1 hover:text-foreground transition-colors">
        {t.nav.howItWorks}
      </a>
      <a href={`${YUSTON_URL}/#features`} className="py-1 hover:text-foreground transition-colors">
        {t.nav.features}
      </a>
      <a href={`${YUSTON_URL}/#pricing`} className="py-1 hover:text-foreground transition-colors">
        {t.nav.pricing}
      </a>
    </>
  );

  return (
    <>
    <header className="ylc-header sticky top-0 z-50 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <Link to="/yourlangcoach" className="flex shrink-0 items-center gap-2 sm:gap-3 group">
          <img
            src={ylcLogo}
            alt="Yuston logo"
            className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl object-cover"
          />
          <span className="font-display font-semibold text-base sm:text-lg md:text-xl tracking-tight text-foreground">
            Yuston
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          {links}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle /><LanguageSwitcher />

          {storeUrl ? (
            // On a phone or tablet: one tap to its own store
            <a href={storeUrl} className="ylc-btn ylc-btn-primary text-sm px-3 sm:px-4 py-2 rounded-lg">
              {t.nav.download}
            </a>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ylc-btn ylc-btn-primary text-sm px-3 sm:px-4 py-2 rounded-lg inline-flex items-center gap-1.5"
                  aria-label="Download Yuston"
                >
                  {t.nav.download}
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-[10rem] bg-popover ylc-vars border-border text-foreground"
              >
                <DropdownMenuItem asChild>
                  <a
                    href={ANDROID_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cursor-pointer focus:bg-[hsl(var(--ylc-fill))] focus:text-primary"
                  >
                    {t.nav.android}
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a
                    href={IPHONE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cursor-pointer focus:bg-[hsl(var(--ylc-fill))] focus:text-primary"
                  >
                    {t.nav.ios}
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
    </>
  );
};

export default YLCHeader;
