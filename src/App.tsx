import { useEffect, type ReactNode } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';

import { detectLocale, LOCALES, t, type Locale } from './i18n';
import { SiteBanner } from './components/SiteBanner';
import { HomePage } from './pages/HomePage';
import { QuizPage } from './pages/QuizPage';
import { ResultPage } from './pages/ResultPage';
import { UI_ASSETS } from './uiAssets';

function validatedLocale(value: string | undefined): Locale {
  return LOCALES.find((locale) => locale === value) ?? 'zh-CN';
}

// This hook is intentionally colocated with the route boundary that validates it.
// eslint-disable-next-line react-refresh/only-export-components
export function useLocale(): Locale {
  const { locale } = useParams();
  return validatedLocale(locale);
}

function RuntimeDocument({ children }: { children: ReactNode }) {
  const location = useLocation();
  const routeLocale = location.pathname.split('/')[1];
  const locale = validatedLocale(routeLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t(locale, 'app.title');
  }, [locale]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--wall-art-image', `url("${UI_ASSETS.wall}")`);
    return () => {
      root.style.removeProperty('--wall-art-image');
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  return children;
}

function RootRedirect() {
  const { search } = useLocation();
  const browserLanguages = navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];
  const locale = detectLocale(browserLanguages);

  return <Navigate to={`/${locale}/${search}`} replace />;
}

function SiteLayout() {
  const locale = useLocale();

  return (
    <>
      <SiteBanner locale={locale} />
      <Outlet />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <RuntimeDocument>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/:locale" element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="result" element={<ResultPage />} />
          </Route>
        </Routes>
      </RuntimeDocument>
    </BrowserRouter>
  );
}

export default App;
