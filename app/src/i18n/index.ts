import zhCN from './messages/zh-CN.json';

export const LOCALES = ['zh-CN', 'zh-TW', 'ja-JP', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

// Task 9 replaces these temporary aliases with complete locale catalogs.
export const MESSAGES: Record<Locale, Record<string, string>> = {
  'zh-CN': zhCN as Record<string, string>,
  'zh-TW': zhCN as Record<string, string>,
  'ja-JP': zhCN as Record<string, string>,
  en: zhCN as Record<string, string>,
};

export function t(locale: Locale, key: string): string {
  const value = MESSAGES[locale]?.[key] ?? MESSAGES['zh-CN'][key];
  if (value === undefined) throw new Error(`missing i18n key: ${key}`);
  return value;
}

export function detectLocale(langs: readonly string[]): Locale {
  for (const language of langs) {
    const normalized = language.toLowerCase();
    if (normalized.startsWith('zh-tw') || normalized.startsWith('zh-hant')) return 'zh-TW';
    if (normalized.startsWith('zh')) return 'zh-CN';
    if (normalized.startsWith('ja')) return 'ja-JP';
    if (normalized.startsWith('en')) return 'en';
  }
  return 'zh-CN';
}
