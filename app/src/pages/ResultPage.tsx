import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { useLocale } from '../App';
import { t } from '../i18n';
import { useQuizStore } from '../store/quizStore';

export function ResultPage() {
  const locale = useLocale();
  const { search } = useLocation();
  const outcome = useQuizStore((state) => state.outcome);
  const quizPath = `/${locale}/quiz${search}`;

  useEffect(() => {
    useQuizStore.getState().hydrateResult();
  }, []);

  return (
    <main className="page-shell">
      <section className="page-card">
        {outcome ? (
          <>
            <h1>{t(locale, `result.${outcome.resultId}.title`)}</h1>
            <Link to={quizPath} onClick={() => useQuizStore.getState().reset()}>
              {t(locale, 'app.restart')}
            </Link>
          </>
        ) : (
          <Link to={quizPath}>{t(locale, 'app.start')}</Link>
        )}
      </section>

      <footer className="disclosures">
        <p>{t(locale, 'app.disclaimer.age')}</p>
        <p>{t(locale, 'app.disclaimer.health')}</p>
        <p>{t(locale, 'app.disclaimer.fan')}</p>
      </footer>
    </main>
  );
}
