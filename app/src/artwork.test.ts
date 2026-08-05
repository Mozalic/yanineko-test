import { describe, expect, it } from 'vitest';

import { ARTWORKS } from './artwork';
import { LOCALES, t } from './i18n';

const ARTWORK_IDS = [
  'home',
  'yani',
  'yaku',
  'hame',
  'kansai',
  'aru',
  'imoko',
  'tatsuro',
  'landlord',
  'noSmokingDay',
  'rentPaid',
  'repeater',
] as const;

const PUBLISHED_ARTWORK_PATHS = Object.keys(
  import.meta.glob('../public/generated/artwork/*.webp'),
).map((path) => path.replace('../public', ''));

describe('ARTWORKS', () => {
  it('covers home plus all eleven outcomes with real generated artwork files', () => {
    expect(Object.keys(ARTWORKS).sort()).toEqual([...ARTWORK_IDS].sort());

    for (const id of ARTWORK_IDS) {
      const artwork = ARTWORKS[id];
      expect(artwork.src, id).toMatch(/^\/generated\/artwork\/[\w-]+\.webp$/);

      expect(PUBLISHED_ARTWORK_PATHS, `${id}:${artwork.src}`).toContain(artwork.src);
    }
  });

  it('resolves every artwork alt and character name in all four locales', () => {
    for (const id of ARTWORK_IDS) {
      const artwork = ARTWORKS[id];
      expect(artwork.altKey).toBe(`art.${id}.alt`);
      expect(artwork.characterKey).toBe(`character.${id}.name`);

      for (const locale of LOCALES) {
        expect(t(locale, artwork.altKey), `${locale}:${artwork.altKey}`).not.toBe(artwork.altKey);
        expect(t(locale, artwork.characterKey), `${locale}:${artwork.characterKey}`).not.toBe(
          artwork.characterKey,
        );
      }
    }
  });
});
