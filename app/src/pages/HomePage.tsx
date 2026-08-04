import { Link, useLocation } from 'react-router-dom';

import { useLocale } from '../App';
import { LOCALES, t } from '../i18n';
import { useQuizStore } from '../store/quizStore';
import { loadDraft } from '../utils/storage';

export function HomePage() {
  const locale = useLocale();
  const { search } = useLocation();
  const hasDraft = loadDraft() !== null;
  const quizPath = `/${locale}/quiz${search}`;

  return (
    <main className="page-shell">
      <section className="page-card" aria-labelledby="home-title">
        <h1 id="home-title">{t(locale, 'app.title')}</h1>
        <p>{t(locale, 'app.tagline')}</p>

        <nav aria-label="language" className="locale-links">
          {LOCALES.map((nextLocale) => (
            <Link key={nextLocale} to={`/${nextLocale}/${search}`} lang={nextLocale}>
              {nextLocale}
            </Link>
          ))}
        </nav>

        <div className="page-actions">
          <Link to={quizPath} onClick={() => useQuizStore.getState().reset()}>
            {t(locale, 'app.start')}
          </Link>
          {hasDraft && <Link to={quizPath}>{t(locale, 'app.continue')}</Link>}
        </div>
      </section>

      <footer className="disclosures">
        <p>{t(locale, 'app.disclaimer.age')}</p>
        <p>{t(locale, 'app.disclaimer.health')}</p>
        <p>{t(locale, 'app.disclaimer.fan')}</p>
      </footer>
    </main>
  );
}
