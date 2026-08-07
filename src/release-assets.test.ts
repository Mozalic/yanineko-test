/// <reference types="node" />

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, relative, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';

import { describe, expect, it } from 'vitest';
import sharp from 'sharp';

import { ARTWORKS } from './artwork';
import { UI_ASSETS } from './uiAssets';

const APP_ROOT = resolve(process.cwd());
const PUBLIC_ROOT = resolve(APP_ROOT, 'public');
const GENERATED_ROOT = resolve(PUBLIC_ROOT, 'generated');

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

const UI_ASSET_DIMENSIONS = new Map<string, readonly [number, number]>([
  [UI_ASSETS.wall, [1254, 1254]],
  [UI_ASSETS.siteBadge, [192, 192]],
  [UI_ASSETS.decor.home, [1254, 1254]],
  [UI_ASSETS.decor.result, [1536, 1024]],
  [UI_ASSETS.shareFrames.standard, [1080, 1440]],
  [UI_ASSETS.shareFrames.story, [1080, 1920]],
  ['/generated/ui/paper-crumple.webp', [1024, 1536]],
]);

const RECORDED_ASSET_CONTRACTS = new Map([
  ['/generated/ui/paper-crumple.webp', {
    dimensions: [1024, 1536] as const,
    minimumBytes: 384 * 1024,
    sha256: '1c7684f7ed723afc38abec01e80230e7c9fd402cbae42c12f9f06127d4021773',
  }],
  ['/generated/artwork/repeater.webp', {
    dimensions: [1080, 1440] as const,
    minimumBytes: 384 * 1024,
    sha256: 'b6b6670fa9c218d1fc6c8bac3a6d33defd5702eb561cc95ab7d30d2618c45ce1',
  }],
  ['/generated/artwork/yani.webp', {
    dimensions: [1080, 1440] as const,
    minimumBytes: 384 * 1024,
    sha256: '95142362dcdbfde39bf5c1b222152591423c84062de53d37c3439643054bc7de',
  }],
  ['/generated/artwork/yaku.webp', {
    dimensions: [1080, 1440] as const,
    minimumBytes: 384 * 1024,
    sha256: '959db111b547e4d529215d59867ceb12d727811e5691a8278d084ac99d59ed49',
  }],
]);

const RECORDED_TRANSPARENT_ASSET_CONTRACTS = new Map([
  [UI_ASSETS.siteBadge, {
    dimensions: [192, 192] as const,
    minimumBytes: 16 * 1024,
    sha256: '16b2029686650320523a78ec02fd6427e13102f70f1ce2af1a87e2328de70eeb',
  }],
]);

const TRANSPARENT_DECORATIONS = [
  ...Object.values(UI_ASSETS.decor),
  UI_ASSETS.siteBadge,
];

const RETIRED_DECORATIONS = [
  'ui/decor-home.png',
  'ui/decor-quiz.png',
  'ui/decor-result.png',
  'ui/decor-quiz-anime-v2.png',
] as const;

const RETIRED_UI_ASSETS = [
  ...RETIRED_DECORATIONS,
  'ui/wall-grime.webp',
  'ui/share-frame-standard.webp',
  'ui/share-frame-story.webp',
] as const;

const FINAL_UI_FILES = [
  'decor-home-anime-v2.png',
  'decor-result-anime-v2.png',
  'paper-crumple.webp',
  'share-frame-standard-anime-v2.webp',
  'share-frame-story-anime-v2.webp',
  'site-badge-cat-paw-v1.png',
  'wall-olive-apartment-v2.webp',
] as const;

const STORY_CONTENT_SAFE_ZONES = [
  { name: 'title and summary', x: 64, y: 64, width: 480, height: 366 },
  { name: 'dimensions', x: 64, y: 430, width: 436, height: 620 },
  { name: 'artwork', x: 580, y: 220, width: 340, height: 480 },
  { name: 'comparison and footer', x: 64, y: 1400, width: 952, height: 480 },
] as const;

async function sampleWebpSafeZones(
  path: string,
  zones: typeof STORY_CONTENT_SAFE_ZONES,
): Promise<Array<{
  name: string;
  meanLuma: number;
  standardDeviation: number;
  darkRatio: number;
  busyEdgeRatio: number;
}>> {
  return Promise.all(zones.map(async (zone) => {
    const { data, info } = await sharp(path)
      .extract({ left: zone.x, top: zone.y, width: zone.width, height: zone.height })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const values = Array.from(
      { length: info.width * info.height },
      (_, index) => data[index * info.channels],
    );
    const meanLuma = values.reduce((total, value) => total + value, 0) / values.length;
    const variance = values.reduce(
      (total, value) => total + (value - meanLuma) ** 2,
      0,
    ) / values.length;
    let darkPixels = 0;
    let busyEdges = 0;
    let edgeSamples = 0;

    values.forEach((value, index) => {
      if (value < 150) darkPixels += 1;
      const x = index % info.width;
      const y = Math.floor(index / info.width);
      if (x > 0) {
        if (Math.abs(value - values[index - 1]) > 30) busyEdges += 1;
        edgeSamples += 1;
      }
      if (y > 0) {
        if (Math.abs(value - values[index - info.width]) > 30) busyEdges += 1;
        edgeSamples += 1;
      }
    });

    return {
      name: zone.name,
      meanLuma,
      standardDeviation: Math.sqrt(variance),
      darkRatio: darkPixels / values.length,
      busyEdgeRatio: busyEdges / edgeSamples,
    };
  }));
}

const OPAQUE_RGBA_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAGklEQVR4nGPgEpH7r2Fk85/BLSDqf0pexX8AMtoHCdC1xmkAAAAASUVORK5CYII=',
  'base64',
);

const RESEARCH_ASSET_HASHES = new Set([
  '7f8022fae799d131253ec8a922350caea8a715548085e7fa8dea842e79a631c1',
  'f86062df25a95c72419f875ef070fd8f7da266d5e1bf4060abf7df1e11ce9106',
  '52c386b53e751ec3b5f8c53724e21fcdfaad8f5fbfe277b8ff6adb489955497c',
  '7b705104ac4fce3e6c963fa949c8170b478fc8908112f7182c51e43feda417b3',
  '52cb27ee536d9d0b3bba94d67b4998f6afde1f5dbe25034b15501c4cfde7d2a8',
  'a3e5dccbdf5466ca7d59eae4bef1dedb00c02a8a1c6f357547e6ea8b1605bcee',
  '7862dbf1d49a8d3706179149f48080b82fce925c7aa74d7f356dc01df7d4f1ad',
  '9672d0deb9f34b59bf364d1fe6de63d0a9d91d84faf1a86336aeb71f9d205ce5',
  '57fc18929b2dd03041fef2e77b4fab2186ae1394d273608730928741c4cf1ce1',
  'cd7374dd62136eb991fd0b7337a25da3c7b14da43a1dd6a81a75706fdfd715dc',
  '6b716e6751c0926a330822073db62039d6a12130626f4ca6ef50040acd7c698f',
  '4f2d3bb1df0bb17502c695b532a9cedf487979f461d7dc88be3c2fc470524986',
  '685ad6f473d56e394c34d3c9463ed821237351719b1ef9e7289ad0928e55f4d5',
  '6c00ca77a34ab9de58173b9f13b6a874bc24af6ace4367275587b9393ed63646',
  'c3a057974820f6a87086dc2d2da8a692257bd83c92947436f6b0ccde946b4a70',
  'dae446465fe4808a1042f22c3bc5d8ef8879a0473535ea69504481c7b155cd93',
  '74888206fe3bebd835383d46d68bd41606785c3cf3d2c426dccbe1000f02237d',
  '9f84eccfccc0bb1ecf9192d63004b7f2d413a6ff67f8d58011b1224bb88d9dcd',
  'db7152125a9ad072ba6edf075d709daa25dbe8403fca134e13fdfaa3f88d5996',
  '9ea8735c6be2bc9b328e16c90c69c79039c5b16e3c5ad475c51726949e61ad76',
  'e7e5973217629732042609a26537d1a1392e2b970907aa9a814ed2d3c6fd37e8',
  'c74210fa8dd87682812ec88f87c70024d43d36a61404909ab931aebbce0b0ac2',
]);

const FORBIDDEN_SOURCE_PATTERNS = [
  /reference[\\/]/i,
  /yanineko-anime\.com/i,
  /chara-(?:pic|face)\d*\.webp/i,
  /official-(?:logo|key-visual)\.webp/i,
  /(?:^|[\\/])(?:logo|kv\d+)\.webp/i,
];

const TEXT_EXTENSIONS = new Set(['.css', '.html', '.json', '.ts', '.tsx']);
const MEDIA_URL_PATTERN = /\/[\w@%+.,~!$&'()*;=:/-]+\.(?:avif|gif|jpe?g|png|svg|webp|woff2?)/gi;

function walkFiles(root: string): string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);
    return entry.isDirectory() ? walkFiles(path) : [path];
  });
}

function relativePosix(root: string, path: string): string {
  return relative(root, path).replaceAll('\\', '/');
}

function readImageDimensions(buffer: Buffer): readonly [number, number] {
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)];
  }

  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Expected a PNG or WebP image');
  }

  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') {
    expect(buffer.subarray(23, 26)).toEqual(Buffer.from([0x9d, 0x01, 0x2a]));
    return [buffer.readUInt16LE(26) & 0x3fff, buffer.readUInt16LE(28) & 0x3fff];
  }
  if (chunk === 'VP8X') {
    return [buffer.readUIntLE(24, 3) + 1, buffer.readUIntLE(27, 3) + 1];
  }
  if (chunk === 'VP8L') {
    expect(buffer[20]).toBe(0x2f);
    const packed = buffer.readUInt32LE(21);
    return [(packed & 0x3fff) + 1, ((packed >>> 14) & 0x3fff) + 1];
  }
  throw new Error(`Unsupported WebP chunk: ${chunk}`);
}

function paethPredictor(left: number, above: number, upperLeft: number): number {
  const estimate = left + above - upperLeft;
  const leftDistance = Math.abs(estimate - left);
  const aboveDistance = Math.abs(estimate - above);
  const upperLeftDistance = Math.abs(estimate - upperLeft);
  if (leftDistance <= aboveDistance && leftDistance <= upperLeftDistance) return left;
  return aboveDistance <= upperLeftDistance ? above : upperLeft;
}

function decodeRgbaPixels(buffer: Buffer) {
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buffer.subarray(0, 8).equals(pngSignature)) throw new Error('Expected a PNG image');

  let width = 0;
  let height = 0;
  let bitDepth = -1;
  let colourType = -1;
  let compressionMethod = -1;
  let filterMethod = -1;
  let interlaceMethod = -1;
  const compressedRows: Buffer[] = [];

  for (let offset = 8; offset + 12 <= buffer.length;) {
    const chunkLength = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + chunkLength;
    if (dataEnd + 4 > buffer.length) throw new Error(`Truncated PNG ${type} chunk`);

    if (type === 'IHDR') {
      width = buffer.readUInt32BE(dataStart);
      height = buffer.readUInt32BE(dataStart + 4);
      bitDepth = buffer[dataStart + 8];
      colourType = buffer[dataStart + 9];
      compressionMethod = buffer[dataStart + 10];
      filterMethod = buffer[dataStart + 11];
      interlaceMethod = buffer[dataStart + 12];
    } else if (type === 'IDAT') {
      compressedRows.push(buffer.subarray(dataStart, dataEnd));
    }

    offset = dataEnd + 4;
  }

  if (width <= 0 || height <= 0) throw new Error('PNG is missing a valid IHDR chunk');
  if (
    bitDepth !== 8
    || colourType !== 6
    || compressionMethod !== 0
    || filterMethod !== 0
    || interlaceMethod !== 0
  ) {
    throw new Error('Expected a non-interlaced 8-bit RGBA PNG');
  }
  if (compressedRows.length === 0) throw new Error('PNG is missing IDAT data');

  const bytesPerPixel = 4;
  const rowLength = width * bytesPerPixel;
  const inflated = inflateSync(Buffer.concat(compressedRows));
  const expectedLength = (rowLength + 1) * height;
  if (inflated.length !== expectedLength) {
    throw new Error(`Unexpected PNG scanline length: ${inflated.length}`);
  }

  const pixels = new Uint8Array(width * height * 4);
  let previousRow = Buffer.alloc(rowLength);
  for (let rowIndex = 0; rowIndex < height; rowIndex += 1) {
    const sourceOffset = rowIndex * (rowLength + 1);
    const filter = inflated[sourceOffset];
    const row = Buffer.alloc(rowLength);

    for (let byteIndex = 0; byteIndex < rowLength; byteIndex += 1) {
      const filtered = inflated[sourceOffset + 1 + byteIndex];
      const left = byteIndex >= bytesPerPixel ? row[byteIndex - bytesPerPixel] : 0;
      const above = previousRow[byteIndex];
      const upperLeft = byteIndex >= bytesPerPixel
        ? previousRow[byteIndex - bytesPerPixel]
        : 0;
      let value: number;

      if (filter === 0) value = filtered;
      else if (filter === 1) value = filtered + left;
      else if (filter === 2) value = filtered + above;
      else if (filter === 3) value = filtered + Math.floor((left + above) / 2);
      else if (filter === 4) value = filtered + paethPredictor(left, above, upperLeft);
      else throw new Error(`Unsupported PNG row filter: ${filter}`);

      row[byteIndex] = value & 0xff;
    }

    pixels.set(row, rowIndex * rowLength);
    previousRow = row;
  }

  return { width, height, pixels };
}

function hasTransparentBackgroundAndSubject(buffer: Buffer): boolean {
  const { width, height, pixels } = decodeRgbaPixels(buffer);
  const corners = [
    pixels[3],
    pixels[(width - 1) * 4 + 3],
    pixels[((height - 1) * width) * 4 + 3],
    pixels[(height * width - 1) * 4 + 3],
  ];
  return corners.every((value) => value === 0)
    && pixels.some((value, offset) => offset % 4 === 3 && value > 0);
}

function visibleGreenSpillCount(buffer: Buffer): number {
  const { pixels } = decodeRgbaPixels(buffer);
  let count = 0;
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const [red, green, blue, alpha] = pixels.subarray(offset, offset + 4);
    if (alpha > 0 && green > 100 && green > red + 40 && green > blue + 40) count += 1;
  }
  return count;
}

function productionSourceFiles(): string[] {
  return [resolve(APP_ROOT, 'index.html'), ...walkFiles(resolve(APP_ROOT, 'src'))].filter((path) => {
    const normalized = relativePosix(APP_ROOT, path);
    return TEXT_EXTENSIONS.has(extname(path))
      && !normalized.includes('.test.')
      && !normalized.startsWith('src/test/');
  });
}

describe('release asset boundary', () => {
  it('keeps the recorded release assets as opaque sRGB WebPs with recorded provenance', async () => {
    for (const [publicUrl, contract] of RECORDED_ASSET_CONTRACTS) {
      const path = resolve(PUBLIC_ROOT, publicUrl.slice(1));
      const buffer = readFileSync(path);
      const metadata = await sharp(path).metadata();

      expect(statSync(path).size, `${publicUrl} minimum byte size`).toBeGreaterThanOrEqual(
        contract.minimumBytes,
      );
      expect(readImageDimensions(buffer), `${publicUrl} dimensions`).toEqual(contract.dimensions);
      expect(metadata.format, `${publicUrl} format`).toBe('webp');
      expect(metadata.space, `${publicUrl} colour space`).toBe('srgb');
      expect(metadata.hasAlpha, `${publicUrl} alpha`).toBe(false);
      expect(createHash('sha256').update(buffer).digest('hex'), `${publicUrl} provenance`).toBe(
        contract.sha256,
      );
    }
  });

  it('keeps the recorded site badge as a transparent sRGB PNG with provenance', async () => {
    for (const [publicUrl, contract] of RECORDED_TRANSPARENT_ASSET_CONTRACTS) {
      const path = resolve(PUBLIC_ROOT, publicUrl.slice(1));
      const buffer = readFileSync(path);
      const metadata = await sharp(path).metadata();

      expect(statSync(path).size, `${publicUrl} minimum byte size`).toBeGreaterThanOrEqual(
        contract.minimumBytes,
      );
      expect(readImageDimensions(buffer), `${publicUrl} dimensions`).toEqual(contract.dimensions);
      expect(metadata.format, `${publicUrl} format`).toBe('png');
      expect(metadata.space, `${publicUrl} colour space`).toBe('srgb');
      expect(metadata.hasAlpha, `${publicUrl} alpha`).toBe(true);
      expect(hasTransparentBackgroundAndSubject(buffer), `${publicUrl} transparency`).toBe(true);
      expect(visibleGreenSpillCount(buffer), `${publicUrl} green spill`).toBe(0);
      expect(createHash('sha256').update(buffer).digest('hex'), `${publicUrl} provenance`).toBe(
        contract.sha256,
      );
    }
  });

  it('publishes home plus all eleven ARTWORKS entries as real 1080x1440 WebP files', () => {
    expect(Object.keys(ARTWORKS).sort()).toEqual([...ARTWORK_IDS].sort());

    for (const id of ARTWORK_IDS) {
      const artwork = ARTWORKS[id];
      expect(artwork.src, id).toMatch(/^\/generated\/artwork\/[\w-]+\.webp$/);

      const path = resolve(PUBLIC_ROOT, artwork.src.slice(1));
      const buffer = readFileSync(path);
      expect(statSync(path).size, artwork.src).toBeGreaterThan(1024);
      expect(readImageDimensions(buffer), artwork.src).toEqual([1080, 1440]);
    }
  });

  it('ships the site badge, both textures, two decorations, and both share frames at key dimensions', () => {
    for (const [publicUrl, expectedDimensions] of UI_ASSET_DIMENSIONS) {
      const path = resolve(PUBLIC_ROOT, publicUrl.slice(1));
      const buffer = readFileSync(path);
      expect(statSync(path).size, publicUrl).toBeGreaterThan(1024);
      expect(readImageDimensions(buffer), publicUrl).toEqual(expectedDimensions);
    }

    for (const publicUrl of TRANSPARENT_DECORATIONS) {
      const buffer = readFileSync(resolve(PUBLIC_ROOT, publicUrl.slice(1)));
      expect(
        hasTransparentBackgroundAndSubject(buffer),
        `${publicUrl} must have transparent corners and a visible subject`,
      ).toBe(true);
      expect(visibleGreenSpillCount(buffer), `${publicUrl} must not leak visible key green`).toBe(0);
    }
  });

  it('publishes exactly the seven approved UI release files', () => {
    const uiFiles = readdirSync(resolve(GENERATED_ROOT, 'ui')).sort();

    expect(uiFiles).toEqual(FINAL_UI_FILES);
  });

  it('keeps every story-card Canvas content zone light and visually quiet', async () => {
    const storyFramePath = resolve(PUBLIC_ROOT, UI_ASSETS.shareFrames.story.slice(1));
    const samples = await sampleWebpSafeZones(storyFramePath, STORY_CONTENT_SAFE_ZONES);

    for (const sample of samples) {
      expect(sample.meanLuma, `${sample.name} must use light old paper`).toBeGreaterThanOrEqual(190);
      expect(sample.standardDeviation, `${sample.name} must remain visually quiet`).toBeLessThan(12);
      expect(sample.darkRatio, `${sample.name} must not contain dark decoration`).toBeLessThan(0.001);
      expect(sample.busyEdgeRatio, `${sample.name} must not contain busy edges`).toBeLessThan(0.002);
    }
  });

  it('does not ship retired UI assets', () => {
    for (const retiredPath of RETIRED_UI_ASSETS) {
      expect(() => statSync(resolve(GENERATED_ROOT, retiredPath)), retiredPath).toThrow();
    }
  });

  it('rejects a fully opaque PNG even when it uses RGBA colour type 6', () => {
    expect(OPAQUE_RGBA_PNG[25]).toBe(6);
    expect(hasTransparentBackgroundAndSubject(OPAQUE_RGBA_PNG)).toBe(false);
  });

  it('keeps every public file under generated and every runtime media URL backed by that directory', () => {
    const publicFiles = walkFiles(PUBLIC_ROOT);
    expect(publicFiles.length).toBeGreaterThan(0);
    for (const path of publicFiles) {
      expect(relativePosix(PUBLIC_ROOT, path), path).toMatch(/^generated\//);
    }

    const mediaUrls = new Set<string>();
    for (const path of productionSourceFiles()) {
      const source = readFileSync(path, 'utf8');
      for (const match of source.matchAll(MEDIA_URL_PATTERN)) {
        mediaUrls.add(match[0]);
      }
    }

    expect(mediaUrls.size).toBeGreaterThan(0);
    for (const mediaUrl of mediaUrls) {
      expect(mediaUrl, 'runtime media must use the generated release boundary').toMatch(/^\/generated\//);
      expect(() => statSync(resolve(PUBLIC_ROOT, mediaUrl.slice(1))), mediaUrl).not.toThrow();
    }
  });

  it('does not reference research inputs or official site originals from production entry and source', () => {
    for (const path of productionSourceFiles()) {
      const source = readFileSync(path, 'utf8');
      for (const pattern of FORBIDDEN_SOURCE_PATTERNS) {
        expect(source, `${relativePosix(APP_ROOT, path)} matched ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it('does not publish known research filenames or byte-identical research assets', () => {
    for (const path of walkFiles(GENERATED_ROOT)) {
      const name = basename(path);
      expect(name).not.toMatch(/^(?:base|page)\.css$/i);
      expect(name).not.toMatch(/^ending-example-myna\.png$/i);
      expect(name).not.toMatch(/^chara-(?:pic|face)\d*\.webp$/i);
      expect(name).not.toMatch(/^(?:official-(?:logo|key-visual)|logo|kv\d+)\.webp$/i);

      const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
      expect(RESEARCH_ASSET_HASHES.has(digest), relativePosix(GENERATED_ROOT, path)).toBe(false);
    }
  });
});
