/// <reference types="node" />

import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, it } from 'vitest';

import { UI_ASSETS } from './uiAssets';

it('registers only the wall, site badge, home/result decor, and two share frames', () => {
  expect(UI_ASSETS).toEqual({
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
  });
  const urls = [
    UI_ASSETS.wall,
    UI_ASSETS.siteBadge,
    ...Object.values(UI_ASSETS.decor),
    ...Object.values(UI_ASSETS.shareFrames),
  ];
  for (const url of urls) {
    expect(url).toMatch(/^\/generated\/ui\/[\w-]+-v[12]\.(?:png|webp)$/);
    expect(statSync(resolve(process.cwd(), 'public', url.slice(1))).size).toBeGreaterThan(1024);
  }
});
