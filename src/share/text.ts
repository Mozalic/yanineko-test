import type { Outcome } from '../core/types';
import { t, type Locale } from '../i18n';
import { fmt } from '../utils/format';

export function buildShareText(locale: Locale, outcome: Outcome, url: string): string {
  const title = t(locale, `result.${outcome.resultId}.title`);
  const short = t(locale, `result.${outcome.resultId}.short`);
  const parts = [fmt(t(locale, 'share.template'), { title }), short];

  if (outcome.hidden === null) {
    const second = t(locale, `result.${outcome.second}.title`);
    parts.push(fmt(t(locale, 'result.almost'), { second }));
  }

  parts.push(url, t(locale, 'share.hashtags'));
  return parts.join(' ');
}

export function buildInviteUrl(origin: string, locale: Locale, outcome: Outcome): string {
  const normalizedOrigin = origin.replace(/\/+$/, '');
  const inviteId = outcome.hidden === null ? outcome.resultId : outcome.first;
  const query = new URLSearchParams({ inv: inviteId }).toString();

  return `${normalizedOrigin}/${encodeURIComponent(locale)}/?${query}`;
}
