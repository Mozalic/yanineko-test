import { Link, useLocation } from 'react-router-dom';

import { useLocale } from '../App';
import { ARTWORKS } from '../artwork';
import { LOCALES, t } from '../i18n';
import { useQuizStore } from '../store/quizStore';
import { loadDraft } from '../utils/storage';

export function HomePage() {
  const locale = useLocale();
  const { search } = useLocation();
  const hasDraft = loadDraft() !== null;
  const quizPath = `/${locale}/quiz${search}`;
  const homeArtwork = ARTWORKS.home;

  return (
    <main className="page-shell home-page">
      <section className="home-scene" aria-labelledby="home-title">
        <div className="home-artwork-panel">
          <img
            className="home-artwork"
            src={homeArtwork.src}
            alt={t(locale, homeArtwork.altKey)}
          />
          <img
            className="scene-decor home-decor"
            src="/generated/ui/decor-home.png"
            alt=""
            aria-hidden="true"
          />
        </div>

        <div className="page-card paper-sheet home-dossier">
          <nav aria-label={t(locale, 'home.languageNavigation')} className="locale-links">
            {LOCALES.map((nextLocale) => (
              <Link
                key={nextLocale}
                to={`/${nextLocale}/${search}`}
                lang={nextLocale}
                aria-current={nextLocale === locale ? 'page' : undefined}
              >
                {nextLocale}
              </Link>
            ))}
          </nav>

          <h1 id="home-title">{t(locale, 'app.title')}</h1>
          <p className="home-tagline">{t(locale, 'app.tagline')}</p>

          <ul className="home-stats" aria-label={t(locale, 'home.stats')}>
            <li>{t(locale, 'home.stat.questions')}</li>
            <li>{t(locale, 'home.stat.dimensions')}</li>
            <li>{t(locale, 'home.stat.endings')}</li>
          </ul>

          <div className="page-actions home-actions" role="group" aria-label={t(locale, 'home.actions')}>
            {hasDraft && (
              <Link to={quizPath} data-action="primary">
                {t(locale, 'app.continue')}
              </Link>
            )}
            <Link
              to={quizPath}
              data-action={hasDraft ? 'secondary' : 'primary'}
              onClick={() => useQuizStore.getState().reset()}
            >
              {t(locale, 'app.start')}
            </Link>
          </div>
        </div>
      </section>

      <footer className="disclosures">
        <p className="notice-ticket">{t(locale, 'app.disclaimer.age')}</p>
        <p className="notice-ticket">{t(locale, 'app.disclaimer.health')}</p>
        <p className="notice-ticket">{t(locale, 'app.disclaimer.fan')}</p>
      </footer>
    </main>
  );
}
