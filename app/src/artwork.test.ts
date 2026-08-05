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

  it('describes the yaku, kansai and landlord scenes accurately in every locale', () => {
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.yaku.altKey))).toEqual([
      '药猫蹲在洗衣角落解开缠绕电线的插画',
      '藥貓蹲在洗衣角落解開纏繞電線的插畫',
      '洗濯スペースにしゃがみ、絡まったケーブルをほどくヤクねこのイラスト',
      'Yaku-neko crouching in a laundry nook and untangling cables',
    ]);
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.kansai.altKey))).toEqual([
      '关西猫正在更换灯泡的插画',
      '關西貓正在更換燈泡的插畫',
      '電球を交換しているカンサイねこのイラスト',
      'Kansai-neko replacing a light bulb',
    ]);
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.landlord.altKey))).toEqual([
      '房东跪在鞋架前扶正并修理鞋架的插画',
      '房東跪在鞋架前扶正並修理鞋架的插畫',
      '靴棚の前にひざまずき、位置を整えて修理する大家のイラスト',
      'The landlord kneeling to align and repair a shoe rack',
    ]);
  });
});
