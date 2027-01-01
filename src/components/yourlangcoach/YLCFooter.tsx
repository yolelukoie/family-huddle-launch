import { useEffect } from "react";
import { ensureYlcFonts } from "@/lib/yourlangcoach/fonts";
import { Link } from "react-router-dom";
import { ARTICLE_PAGES } from "@/lib/yourlangcoach/articles";
import { SUPPORT_EMAIL } from "@/lib/yourlangcoach/content";
import { useYlcLang } from "@/lib/yourlangcoach/i18n";
import ylcLogo from "@/assets/yuston-icon.png";

/** showArticles (the landing): links to the articles written in the language being shown. */
const YLCFooter = ({ home = "/yourlangcoach", showArticles }: { home?: string; showArticles?: boolean }) => {
  const { t, lang } = useYlcLang();
  useEffect(ensureYlcFonts, []);
  const articles = showArticles ? ARTICLE_PAGES.filter((page) => page.lang === lang) : [];

  return (
    <footer className="ylc-footer border-t border-border mt-16">
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div>
            <Link to={home} className="flex items-center gap-2.5 mb-3">
              <img
                src={ylcLogo}
                alt="Yuston logo"
                className="w-9 h-9 rounded-xl object-cover"
              />
              <span className="font-display font-semibold text-base tracking-tight text-foreground">
                Yuston
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm">
              {t.footer.needHelp}{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-primary hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Link
              to="/yourlangcoach/terms"
              className="text-[hsl(var(--ylc-ink-2))] hover:text-foreground transition-colors"
            >
              {t.footer.terms}
            </Link>
            <Link
              to="/yourlangcoach/privacy"
              className="text-[hsl(var(--ylc-ink-2))] hover:text-foreground transition-colors"
            >
              {t.footer.privacy}
            </Link>
            <Link
              to="/yourlangcoach/refund"
              className="text-[hsl(var(--ylc-ink-2))] hover:text-foreground transition-colors"
            >
              {t.footer.refund}
            </Link>
            <Link
              to="/yourlangcoach/delete-account"
              className="text-[hsl(var(--ylc-ink-2))] hover:text-foreground transition-colors"
            >
              {t.footer.deleteAccount}
            </Link>
          </nav>
        </div>

        {articles.length > 0 && (
          <ul className="mt-8 space-y-2 text-sm">
            {articles.map((article) => (
              <li key={article.path}>
                <Link to={article.path} className="text-[hsl(var(--ylc-ink-2))] hover:text-foreground transition-colors">
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 pt-6 border-t border-border text-xs text-muted-foreground">
          © {new Date().getFullYear()} Family Huddle. {t.footer.rights}
        </div>
      </div>
    </footer>
  );
};

export default YLCFooter;
