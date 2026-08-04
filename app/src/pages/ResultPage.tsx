import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';

import { useLocale } from '../App';
import { compatibility, compatBucket } from '../core/compare';
import { DIMS, RESULT_IDS, type ResultId } from '../core/types';
import { t } from '../i18n';
import { CARD_SIZES, downloadCard, drawShareCard } from '../share/card';
import { buildInviteUrl, buildShareText } from '../share/text';
import { useQuizStore } from '../store/quizStore';
import { useThemeStore } from '../store/themeStore';
import { fmt } from '../utils/format';

function isResultId(value: string | null): value is ResultId {
  return value !== null && RESULT_IDS.some((id) => id === value);
}

function Disclosures({ locale }: { locale: ReturnType<typeof useLocale> }) {
  return (
    <footer className="disclosures">
      <p>{t(locale, 'app.disclaimer.age')}</p>
      <p>{t(locale, 'app.disclaimer.health')}</p>
      <p>{t(locale, 'app.disclaimer.fan')}</p>
    </footer>
  );
}

export function ResultPage() {
  const locale = useLocale();
  const { search } = useLocation();
  const [params] = useSearchParams();
  const outcome = useQuizStore((state) => state.outcome);
  const theme = useThemeStore((state) => state.theme);
  const noticeUnlocked = useThemeStore((state) => state.noticeUnlocked);
  const setTheme = useThemeStore((state) => state.setTheme);
  const [copied, setCopied] = useState(false);
  const quizPath = `/${locale}/quiz${search}`;

  useEffect(() => {
    useQuizStore.getState().hydrateResult();
  }, []);

  if (!outcome) {
    return (
      <main className="page-shell">
        <section className="page-card">
          <Link to={quizPath}>{t(locale, 'app.start')}</Link>
        </section>
        <Disclosures locale={locale} />
      </main>
    );
  }

  const inviterValue = params.get('inv');
  const inviter = isResultId(inviterValue) ? inviterValue : null;
  const myRegular = outcome.first;
  const compareScore = inviter === null ? null : compatibility(myRegular, inviter);
  const shareUrl = new URL(`/${locale}/`, window.location.origin).toString();
  const shareText = buildShareText(locale, outcome, shareUrl);

  const copyText = async (text: string) => {
    setCopied(false);
    const clipboard = navigator.clipboard;
    if (typeof clipboard?.writeText !== 'function') return;

    try {
      await clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard denial is a recoverable browser limitation.
    }
  };

  const share = async () => {
    setCopied(false);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        // A rejected or unavailable Web Share operation falls back to text copy.
      }
    }

    await copyText(shareText);
  };

  const download = (size: 'standard' | 'story') => {
    const { w, h } = CARD_SIZES[size];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
    if (context === null) return;

    drawShareCard(context, {
      size,
      locale,
      outcome,
      theme,
      url: shareUrl,
      compareWith: inviter ?? undefined,
    });
    downloadCard(canvas, `yanineko-${outcome.resultId}-${size}.png`);
  };

  return (
    <main className="page-shell">
      <section className="page-card">
        {noticeUnlocked && (
          <button
            type="button"
            onClick={() => setTheme(theme === 'sticky' ? 'notice' : 'sticky')}
          >
            {t(locale, 'theme.toggle')}
          </button>
        )}

        <h1>{t(locale, `result.${outcome.resultId}.title`)}</h1>
        <p>{t(locale, `result.${outcome.resultId}.body`)}</p>

        <section>
          <h2>{t(locale, 'result.why')}</h2>
          {outcome.hidden === null && (
            <p>
              {fmt(t(locale, 'result.almost'), {
                second: t(locale, `result.${outcome.second}.title`),
              })}
            </p>
          )}
          {outcome.clarity === 'low' && <p>{t(locale, 'result.lowClarity')}</p>}
          <details>
            <summary>{t(locale, 'result.dims')}</summary>
            <ul>
              {DIMS.map((dimension) => (
                <li key={dimension}>{dimension}: {outcome.normalized[dimension]}</li>
              ))}
            </ul>
          </details>
        </section>

        {inviter !== null && compareScore !== null && (
          <section aria-labelledby="compare-heading">
            <h2 id="compare-heading">{t(locale, 'compare.title')}</h2>
            <p>{t(locale, 'compare.you')}: {t(locale, `result.${myRegular}.title`)}</p>
            <p>{t(locale, 'compare.them')}: {t(locale, `result.${inviter}.title`)}</p>
            <p>
              {fmt(t(locale, 'compare.score'), { p: compareScore })}{' '}
              {t(locale, `compare.${compatBucket(compareScore)}`)}
            </p>
          </section>
        )}

        <div className="page-actions">
          <button type="button" onClick={share}>{t(locale, 'share.copy')}</button>
          <button
            type="button"
            onClick={() => copyText(buildInviteUrl(window.location.origin, locale, outcome))}
          >
            {t(locale, 'share.invite')}
          </button>
          <button type="button" onClick={() => download('standard')}>
            {t(locale, 'share.download')} 3:4
          </button>
          <button type="button" onClick={() => download('story')}>
            {t(locale, 'share.download')} 9:16
          </button>
          <Link to={quizPath} onClick={() => useQuizStore.getState().reset()}>
            {t(locale, 'app.restart')}
          </Link>
        </div>
        {copied && <p role="status">{t(locale, 'share.copied')}</p>}
      </section>

      <Disclosures locale={locale} />
    </main>
  );
}
