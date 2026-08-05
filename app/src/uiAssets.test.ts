/// <reference types="node" />

import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, it } from 'vitest';

import { UI_ASSETS } from './uiAssets';

it('registers exactly the six approved versioned UI assets', () => {
  expect(UI_ASSETS).toEqual({
    wall: '/generated/ui/wall-olive-apartment-v2.webp',
    decor: {
      home: '/generated/ui/decor-home-anime-v2.png',
      quiz: '/generated/ui/decor-quiz-anime-v2.png',
      result: '/generated/ui/decor-result-anime-v2.png',
    },
    shareFrames: {
      standard: '/generated/ui/share-frame-standard-anime-v2.webp',
      story: '/generated/ui/share-frame-story-anime-v2.webp',
    },
  });
  const urls = [
    UI_ASSETS.wall,
    ...Object.values(UI_ASSETS.decor),
    ...Object.values(UI_ASSETS.shareFrames),
  ];
  for (const url of urls) {
    expect(url).toMatch(/^\/generated\/ui\/[\w-]+-v2\.(?:png|webp)$/);
    expect(statSync(resolve(process.cwd(), 'public', url.slice(1))).size).toBeGreaterThan(1024);
  }
});
