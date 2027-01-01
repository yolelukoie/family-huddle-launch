import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Refund from "./pages/Refund";
import DeleteAccount from "./pages/DeleteAccount";
import Auth from "./pages/Auth";
import AuthCallback from "./pages/AuthCallback";
import ResetPassword from "./pages/ResetPassword";
import AppLinkTest from "./pages/AppLinkTest";
import NotFound from "./pages/NotFound";
import YLCIndex from "./pages/yourlangcoach/Index";
import YLCTerms from "./pages/yourlangcoach/Terms";
import YLCPrivacy from "./pages/yourlangcoach/Privacy";
import YLCRefund from "./pages/yourlangcoach/Refund";
import YLCDeleteAccount from "./pages/yourlangcoach/DeleteAccount";
import YLCAuth from "./pages/yourlangcoach/Auth";
import YLCAuthCallback from "./pages/yourlangcoach/AuthCallback";
import YLCAuthConfirm from "./pages/yourlangcoach/AuthConfirm";
import YLCResetPassword from "./pages/yourlangcoach/ResetPassword";
import YLCTeacherPartner from "./pages/yourlangcoach/TeacherPartner";
import YLCTeacherPartnerJoin from "./pages/yourlangcoach/TeacherPartnerJoin";
import YLCTeacherReferral from "./pages/yourlangcoach/TeacherReferral";
import YLCTeacherStudentReferral from "./pages/yourlangcoach/TeacherStudentReferral";
import YLCDiscountReferral from "./pages/yourlangcoach/DiscountReferral";
import YLCArticle from "./pages/yourlangcoach/Article";
import YLCArticles from "./pages/yourlangcoach/Articles";
import { ARTICLE_LANGS, ARTICLE_PAGES, articleListPath } from "./lib/yourlangcoach/articles";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/refund" element={<Refund />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/auth/reset" element={<ResetPassword />} />
          <Route path="/auth/app-link-test" element={<AppLinkTest />} />
          <Route path="/yourlangcoach" element={<YLCIndex />} />
          <Route path="/yourlangcoach/ru" element={<YLCIndex pathLang="ru" />} />
          <Route path="/yourlangcoach/he" element={<YLCIndex pathLang="he" />} />
          {ARTICLE_LANGS.map((lang) => (
            <Route key={lang} path={articleListPath(lang)} element={<YLCArticles lang={lang} />} />
          ))}
          {ARTICLE_PAGES.map(({ path, slug, lang }) => (
            <Route key={path} path={path} element={<YLCArticle slug={slug} lang={lang} />} />
          ))}
          <Route path="/yourlangcoach/terms" element={<YLCTerms />} />
          <Route path="/yourlangcoach/privacy" element={<YLCPrivacy />} />
          <Route path="/yourlangcoach/refund" element={<YLCRefund />} />
          <Route path="/yourlangcoach/delete-account" element={<YLCDeleteAccount />} />
          <Route path="/yourlangcoach/auth" element={<YLCAuth />} />
          <Route path="/yourlangcoach/auth/callback" element={<YLCAuthCallback />} />
          <Route path="/yourlangcoach/auth/confirm" element={<YLCAuthConfirm />} />
          <Route path="/yourlangcoach/auth/reset" element={<YLCResetPassword />} />
          <Route path="/yourlangcoach/tpp" element={<YLCTeacherPartner />} />
          {/* Legacy alias: the 2026-09-13 redirect stub sent visitors here; keep so copied URLs still work */}
          <Route path="/yourlangcoach/tpp/app" element={<YLCTeacherPartner />} />
          <Route path="/yourlangcoach/tpp/join" element={<YLCTeacherPartnerJoin />} />
          <Route path="/yourlangcoach/teacher/:code" element={<YLCTeacherReferral />} />
          <Route path="/yourlangcoach/t/:code" element={<YLCTeacherStudentReferral />} />
          <Route path="/yourlangcoach/d/:code" element={<YLCDiscountReferral />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
