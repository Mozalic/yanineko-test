import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, relative, resolve } from 'node:path';

const distRoot = resolve(process.cwd(), 'dist');
const maxJavaScriptChunkBytes = 500_000;
const requiredReleaseFiles = [
  'index.html',
  'generated/artwork/home-ensemble.webp',
  'generated/artwork/yani.webp',
  'generated/artwork/yaku.webp',
  'generated/artwork/hame.webp',
  'generated/artwork/kansai.webp',
  'generated/artwork/aru.webp',
  'generated/artwork/imoko.webp',
  'generated/artwork/tatsuro.webp',
  'generated/artwork/landlord.webp',
  'generated/artwork/noSmokingDay.webp',
  'generated/artwork/rentPaid.webp',
  'generated/artwork/repeater.webp',
  'generated/ui/decor-home-anime-v2.png',
  'generated/ui/decor-result-anime-v2.png',
  'generated/ui/paper-crumple.webp',
  'generated/ui/share-frame-standard-anime-v2.webp',
  'generated/ui/share-frame-story-anime-v2.webp',
  'generated/ui/site-badge-cat-paw-v1.png',
  'generated/ui/wall-olive-apartment-v2.webp',
];
const retiredLegacyUiPaths = new Set([
  'generated/ui/wall-grime.webp',
  'generated/ui/decor-home.png',
  'generated/ui/decor-quiz.png',
  'generated/ui/decor-quiz-anime-v2.png',
  'generated/ui/decor-result.png',
  'generated/ui/share-frame-standard.webp',
  'generated/ui/share-frame-story.webp',
]);
const textExtensions = new Set(['.css', '.html', '.js', '.json', '.map', '.svg', '.txt', '.webmanifest', '.xml']);
const forbiddenText = [
  /reference[\\/]/i,
  /yanineko-anime\.com/i,
  /chara-(?:pic|face)\d*\.webp/i,
  /official-(?:logo|key-visual)\.webp/i,
  /(?:^|[\\/])(?:logo|kv\d+)\.webp/i,
];
const forbiddenName = [
  /^(?:base|page)\.css$/i,
  /^ending-example-myna\.png$/i,
  /^chara-(?:pic|face)\d*\.webp$/i,
  /^(?:official-(?:logo|key-visual)|logo|kv\d+)\.webp$/i,
];
const forbiddenHashes = new Set([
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

function walk(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function walkDirectories(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) {
      return [];
    }
    const path = resolve(root, entry.name);
    return [path, ...walkDirectories(path)];
  });
}

if (!existsSync(distRoot)) {
  throw new Error('dist/ is missing; run npm run build before npm run audit:dist');
}

const files = walk(distRoot);
const failures = [];
for (const requiredPath of requiredReleaseFiles) {
  const path = resolve(distRoot, ...requiredPath.split('/'));
  if (!existsSync(path) || !statSync(path).isFile()) {
    failures.push(`${requiredPath}: missing required release file`);
  }
}
for (const path of walkDirectories(distRoot)) {
  if (basename(path).toLowerCase() === 'reference') {
    failures.push(`${relative(distRoot, path).replaceAll('\\', '/')}: forbidden reference directory`);
  }
}
for (const path of files) {
  const displayPath = relative(distRoot, path).replaceAll('\\', '/');
  if (extname(path).toLowerCase() === '.js' && statSync(path).size > maxJavaScriptChunkBytes) {
    failures.push(
      `${displayPath}: JavaScript chunk exceeds ${maxJavaScriptChunkBytes / 1000} kB budget`,
    );
  }
  if (displayPath.split('/').some((segment) => segment.toLowerCase() === 'reference')) {
    failures.push(`${displayPath}: contains a reference directory segment`);
  }
  if (retiredLegacyUiPaths.has(displayPath)) {
    failures.push(`${displayPath}: retired legacy UI asset`);
  }

  const name = basename(path);
  if (forbiddenName.some((pattern) => pattern.test(name))) {
    failures.push(`${displayPath}: matches a research/original filename`);
  }

  const buffer = readFileSync(path);
  const digest = createHash('sha256').update(buffer).digest('hex');
  if (forbiddenHashes.has(digest)) {
    failures.push(`${displayPath}: byte-identical to a recorded research asset`);
  }

  if (textExtensions.has(extname(path).toLowerCase())) {
    const source = buffer.toString('utf8');
    for (const pattern of forbiddenText) {
      if (pattern.test(source)) {
        failures.push(`${displayPath}: contains forbidden release text ${pattern}`);
      }
    }
  }
}

if (failures.length > 0) {
  throw new Error(`Release asset audit failed:\n${failures.join('\n')}`);
}

console.log(
  `Release asset audit passed: ${files.length} dist files scanned; `
  + `${requiredReleaseFiles.length} required files present; `
  + 'JavaScript chunks within 500 kB; '
  + 'no research directories, domains, filenames, or hashes found.',
);
