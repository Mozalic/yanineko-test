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

  it('uses the requested Chinese display names for Yaku-neko and Aru-neko', () => {
    expect(t('zh-CN', ARTWORKS.yaku.characterKey)).toBe('嗑药猫');
    expect(t('zh-TW', ARTWORKS.yaku.characterKey)).toBe('嗑藥貓');
    expect(t('zh-CN', ARTWORKS.aru.characterKey)).toBe('酒精猫');
    expect(t('zh-TW', ARTWORKS.aru.characterKey)).toBe('酒精貓');
    expect(t('zh-CN', ARTWORKS.aru.altKey)).toBe('酒精猫坐在待整理杯罐旁的插画');
    expect(t('zh-TW', ARTWORKS.aru.altKey)).toBe('酒精貓坐在待整理杯罐旁的插畫');
  });

  it('describes the regenerated Yani-neko and Yaku-neko scenes accurately', () => {
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.yani.altKey))).toEqual([
      '尼古喵喵在脏乱房间里守着满是烟蒂的烟灰缸吸烟的插画',
      '尼古喵喵在髒亂房間裡守著滿是菸蒂的菸灰缸吸菸的插畫',
      '散らかった部屋で吸い殻だらけの灰皿を前に煙草を吸うヤニねこのイラスト',
      'Illustration of Nico Neko smoking in a messy room in front of an ashtray full of butts',
    ]);
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.yaku.altKey))).toEqual([
      '嗑药猫在脏乱房间里攥着无标识止痛药板、周围散落空药板的插画',
      '嗑藥貓在髒亂房間裡攥著無標示止痛藥板、周圍散落空藥板的插畫',
      '散らかった部屋で無地の鎮痛薬シートを握り、空のシートに囲まれたヤクねこのイラスト',
      'Illustration of Yaku Neko in a messy room clutching an unmarked painkiller blister pack, empty packs scattered around',
    ]);
  });

  it('keeps the kansai and landlord scene descriptions accurate', () => {
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.kansai.altKey))).toEqual([
      '关西猫正在更换灯泡的插画',
      '關西貓正在更換燈泡的插畫',
      '電球を交換しているカンサイねこのイラスト',
      'Illustration of Kansai Neko replacing a light bulb',
    ]);
    expect(LOCALES.map((locale) => t(locale, ARTWORKS.landlord.altKey))).toEqual([
      '房东跪在鞋架前扶正并修理鞋架的插画',
      '房東跪在鞋架前扶正並修理鞋架的插畫',
      '靴棚の前にひざまずき、位置を整えて修理する大家のイラスト',
      'Illustration of the Landlord kneeling in front of a shoe rack, straightening and fixing it',
    ]);
  });
});
