import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';

import { useLocale } from '../App';
import { ARTWORKS } from '../artwork';
import { DecorativeSceneImage } from '../components/DecorativeSceneImage';
import { ProfileRadar } from '../components/ProfileRadar';
import { compatibility, compatBucket } from '../core/compare';
import { DIMS, RESULT_IDS, type ResultId } from '../core/types';
import { ResultDebugPanel } from '../debug/ResultDebugPanel';
import { resolveResultPreview } from '../debug/resultPreview';
import { t } from '../i18n';
import {
  CARD_SIZES,
  downloadCard,
  drawShareCard,
  loadCardAssets,
  type CardAssets,
} from '../share/card';
import { buildInviteUrl, buildShareText } from '../share/text';
import { useQuizStore } from '../store/quizStore';
import { fmt } from '../utils/format';

function isResultId(value: string | null): value is ResultId {
  return value !== null && RESULT_IDS.some((id) => id === value);
}

function Disclosures({ locale }: { locale: ReturnType<typeof useLocale> }) {
  return (
    <footer className="disclosures">
      <p className="notice-ticket">{t(locale, 'app.disclaimer.age')}</p>
      <p className="notice-ticket">{t(locale, 'app.disclaimer.health')}</p>
      <p className="notice-ticket">{t(locale, 'app.disclaimer.fan')}</p>
    </footer>
  );
}

export function ResultPage() {
  const locale = useLocale();
  const { search } = useLocation();
  const [params] = useSearchParams();
  const actualOutcome = useQuizStore((state) => state.outcome);
  const preview = resolveResultPreview(params, actualOutcome);
  const outcome = preview.outcome;
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const downloadLock = useRef(false);
  const mounted = useRef(true);
  const quizPath = `/${locale}/quiz${search}`;

  useEffect(() => {
    mounted.current = true;
    useQuizStore.getState().hydrateResult();
    return () => {
      mounted.current = false;
    };
  }, []);

  if (!outcome) {
    return (
      <main className="page-shell">
        <section className="page-card">
          <div className="page-actions">
            <Link to={quizPath} data-action="primary">
              {t(locale, 'app.start')}
            </Link>
          </div>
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
  const resultArtwork = ARTWORKS[outcome.resultId];
  const inviteDisabled = preview.isPreview || actualOutcome === null;

  const copyText = async (text: string) => {
    if (!mounted.current) return;
    setCopied(false);
    const clipboard = navigator.clipboard;
    if (typeof clipboard?.writeText !== 'function') return;

    try {
      await clipboard.writeText(text);
      if (mounted.current) setCopied(true);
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

  const copyInvite = async () => {
    if (inviteDisabled || actualOutcome === null) return;
    await copyText(buildInviteUrl(window.location.origin, locale, actualOutcome));
  };

  const download = async (size: 'standard' | 'story') => {
    if (downloadLock.current) return;
    downloadLock.current = true;
    setDownloading(true);

    const { w, h } = CARD_SIZES[size];
    try {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext('2d');
      if (context === null) return;

      let assets: CardAssets = {};
      try {
        assets = await loadCardAssets(outcome.resultId, size);
      } catch {
        // Unexpected loader failures still fall back to the complete text card.
      }
      if (!mounted.current) return;

      drawShareCard(context, {
        size,
        locale,
        outcome,
        url: shareUrl,
        compareWith: inviter ?? undefined,
      }, assets);
      await downloadCard(canvas, `yanineko-${outcome.resultId}-${size}.png`);
    } catch {
      // Download failures leave the rest of the result actions available.
    } finally {
      downloadLock.current = false;
      if (mounted.current) setDownloading(false);
    }
  };

  return (
    <main className="page-shell result-page">
      <section className="result-layout" aria-labelledby="result-title">
        <article className="result-poster">
          <img
            className="result-artwork"
            src={resultArtwork.src}
            alt={t(locale, resultArtwork.altKey)}
          />
          <p className="character-name">{t(locale, resultArtwork.characterKey)}</p>
          <DecorativeSceneImage scene="result" className="result-decor" />
        </article>

        <article className="page-card paper-sheet result-dossier">
          {preview.debugEnabled && (
            <ResultDebugPanel
              locale={locale}
              selectedEnding={preview.selectedEnding}
              hasActualOutcome={actualOutcome !== null}
            />
          )}
          <h1 id="result-title">{t(locale, `result.${outcome.resultId}.title`)}</h1>
          <p className="result-body">{t(locale, `result.${outcome.resultId}.body`)}</p>

          <section className="result-explanation">
            <h2>{t(locale, 'result.why')}</h2>
            {outcome.hidden === null && (
              <p className="runner-up">
                {fmt(t(locale, 'result.almost'), {
                  second: t(locale, `result.${outcome.second}.title`),
                })}
              </p>
            )}
            {outcome.hidden === null && outcome.clarity === 'low' && (
              <p>{t(locale, 'result.lowClarity')}</p>
            )}
            <details open className="dimension-profile">
              <summary>{t(locale, 'result.dims')}</summary>
              <ProfileRadar label={t(locale, 'result.dims')} scores={outcome.normalized} />
              <ul>
                {DIMS.map((dimension) => (
                  <li key={dimension}>
                    <span>{t(locale, `dim.${dimension}`)}</span>
                    <meter
                      min={-2}
                      max={2}
                      value={outcome.normalized[dimension]}
                      aria-label={t(locale, `dim.${dimension}`)}
                    />
                    <strong>{outcome.normalized[dimension]}</strong>
                  </li>
                ))}
              </ul>
            </details>
          </section>

          {inviter !== null && compareScore !== null && (
            <section className="compare-ticket" aria-labelledby="compare-heading">
              <h2 id="compare-heading">{t(locale, 'compare.title')}</h2>
              <p>{t(locale, 'compare.you')}: {t(locale, `result.${myRegular}.title`)}</p>
              <p>{t(locale, 'compare.them')}: {t(locale, `result.${inviter}.title`)}</p>
              <p>
                {fmt(t(locale, 'compare.score'), { p: compareScore })}{' '}
                {t(locale, `compare.${compatBucket(compareScore)}`)}
              </p>
            </section>
          )}

          <div className="result-actions">
            <div
              className="page-actions result-primary-actions"
              role="group"
              aria-label={t(locale, 'result.primaryActions')}
            >
              <button type="button" data-action="primary" onClick={share}>
                {t(locale, 'share.copy')}
              </button>
              <button
                type="button"
                data-action="primary"
                disabled={downloading}
                aria-busy={downloading || undefined}
                onClick={() => void download('standard')}
              >
                {t(locale, 'share.download')} 3:4
              </button>
              <button
                type="button"
                data-action="primary"
                disabled={downloading}
                aria-busy={downloading || undefined}
                onClick={() => void download('story')}
              >
                {t(locale, 'share.download')} 9:16
              </button>
            </div>
            <button
              type="button"
              data-action="secondary"
              disabled={inviteDisabled}
              aria-describedby={inviteDisabled ? 'debug-invite-disabled' : undefined}
              onClick={() => void copyInvite()}
            >
              {t(locale, 'share.invite')}
            </button>
            {inviteDisabled && (
              <p id="debug-invite-disabled" className="debug-invite-note">
                {t(locale, 'debug.inviteDisabled')}
              </p>
            )}
            <Link
              to={quizPath}
              data-action="tertiary"
              onClick={() => useQuizStore.getState().reset()}
            >
              {t(locale, 'app.restart')}
            </Link>
          </div>
          {copied && <p role="status">{t(locale, 'share.copied')}</p>}
        </article>
      </section>

      <Disclosures locale={locale} />
    </main>
  );
}
