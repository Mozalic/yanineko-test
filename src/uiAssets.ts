export const UI_ASSETS = {
  wall: '/generated/ui/wall-olive-apartment-v2.webp',
  siteBadge: '/generated/ui/site-badge-cat-paw-v1.png',
  decor: {
    home: '/generated/ui/decor-home-anime-v2.png',
    result: '/generated/ui/decor-result-anime-v2.png',
  },
  shareFrames: {
    standard: '/generated/ui/share-frame-standard-anime-v2.webp',
    story: '/generated/ui/share-frame-story-anime-v2.webp',
  },
} as const;

export type SceneDecorId = keyof typeof UI_ASSETS.decor;
