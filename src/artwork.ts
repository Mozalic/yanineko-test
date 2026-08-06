import type { Outcome } from './core/types';

export type ArtworkId = Outcome['resultId'] | 'home';

export interface Artwork {
  src: string;
  altKey: string;
  characterKey: string;
}

export const ARTWORKS: Record<ArtworkId, Artwork> = {
  home: {
    src: '/generated/artwork/home-ensemble.webp',
    altKey: 'art.home.alt',
    characterKey: 'character.home.name',
  },
  yani: {
    src: '/generated/artwork/yani.webp',
    altKey: 'art.yani.alt',
    characterKey: 'character.yani.name',
  },
  yaku: {
    src: '/generated/artwork/yaku.webp',
    altKey: 'art.yaku.alt',
    characterKey: 'character.yaku.name',
  },
  hame: {
    src: '/generated/artwork/hame.webp',
    altKey: 'art.hame.alt',
    characterKey: 'character.hame.name',
  },
  kansai: {
    src: '/generated/artwork/kansai.webp',
    altKey: 'art.kansai.alt',
    characterKey: 'character.kansai.name',
  },
  aru: {
    src: '/generated/artwork/aru.webp',
    altKey: 'art.aru.alt',
    characterKey: 'character.aru.name',
  },
  imoko: {
    src: '/generated/artwork/imoko.webp',
    altKey: 'art.imoko.alt',
    characterKey: 'character.imoko.name',
  },
  tatsuro: {
    src: '/generated/artwork/tatsuro.webp',
    altKey: 'art.tatsuro.alt',
    characterKey: 'character.tatsuro.name',
  },
  landlord: {
    src: '/generated/artwork/landlord.webp',
    altKey: 'art.landlord.alt',
    characterKey: 'character.landlord.name',
  },
  noSmokingDay: {
    src: '/generated/artwork/noSmokingDay.webp',
    altKey: 'art.noSmokingDay.alt',
    characterKey: 'character.noSmokingDay.name',
  },
  rentPaid: {
    src: '/generated/artwork/rentPaid.webp',
    altKey: 'art.rentPaid.alt',
    characterKey: 'character.rentPaid.name',
  },
  repeater: {
    src: '/generated/artwork/repeater.webp',
    altKey: 'art.repeater.alt',
    characterKey: 'character.repeater.name',
  },
};
