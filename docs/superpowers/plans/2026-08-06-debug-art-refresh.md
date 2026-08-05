# Ending Debug and Apartment Art Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add URL-gated previews for all 11 endings and replace the yellow/realistic UI treatment with the approved C “dirty olive × roasted-brown” palette and generated anime-style apartment/smoking-prop artwork.

**Architecture:** Keep scoring, storage, routing, result IDs, character artwork, and share-card public interfaces unchanged. Add a pure URL-to-preview resolver plus a localized Debug panel, then make `ResultPage` consume one clearly named display outcome while keeping the persisted outcome isolated. Centralize the six versioned UI-art paths, use one resilient decorative-image component, inject the wall path through a CSS custom property, and let the share-card loader consume the same registry.

**Tech Stack:** React 18, TypeScript 6, React Router 7, Zustand 5, Vitest 4, Testing Library, Vite 8, Canvas 2D, built-in ImageGen, Pillow-backed chroma-key processing.

**Source of truth:** `docs/superpowers/specs/2026-08-06-debug-art-refresh-design.md`

## Global Constraints

- Work only in `D:/Project/Codex/Yanineko/.worktrees/yanineko-quiz-phase1`. Run `npm`/JavaScript commands from its `app/` directory; return to the worktree root before every `git`, `reference/`, `.superpowers/`, or asset-path command unless a step explicitly says otherwise.
- Preserve all questions, scores, hidden-ending rules, storage schemas, invitations, four locales, and the existing 1080×1440 / 1080×1920 share-card APIs.
- `debug=1` is the only gate that may expose Debug UI. An `ending` parameter without that exact gate is ignored.
- Debug selection is URL-only. It must not call store submission/reset APIs or write answers, drafts, outcomes, invitations, or localStorage.
- A synthetic preview drives the poster, copy, comparison, share text, card artwork, and download filename; invite generation is disabled for every synthetic preview, including the no-result default `yani` preview.
- Approved palette: wall `#74745e`, wall shadow `#4c4f3d`, wall highlight `#9b987d`, wood `#49372c`, paper `#e8dfc8`, primary `#6f452f`, primary text `#fff2de`, secondary `#b0a589`, ink `#171a16`.
- Generate smoking props as extinguished, unbranded, thick-outline cel art. Do not use CSS, SVG, Canvas, or multiple runtime images to assemble cigarette butts, ash, stains, or ashtrays.
- Official episode artwork is research input only. Do not copy its pixels or composition into release assets, and never publish `reference/` files or known official hashes.
- Do not place a minor in tobacco/alcohol behavior. New UI art contains no characters, readable text, logos, brands, watermarks, or burning close-ups.
- Keep native radios, keyboard completion, visible focus, minimum 44px controls, `prefers-reduced-motion`, and no horizontal scrolling at 360px.
- Do not add a result-page language selector. “Language changes preserve Debug parameters” is satisfied by the existing query-preserving route behavior and characterization tests.
- Use TDD for code and asset contracts. End each implementation task with its targeted tests passing and a focused commit.

## File Structure

### Create

- `app/src/debug/resultPreview.ts` — pure ending-ID parsing, deterministic preview outcomes, and real/preview resolution.
- `app/src/debug/resultPreview.test.ts` — all 11 IDs, fallback table, immutability, and metadata contract.
- `app/src/debug/ResultDebugPanel.tsx` — localized, URL-writing, accessible ending chooser.
- `app/src/debug/ResultDebugPanel.test.tsx` — visibility, grouping, localization, and query preservation.
- `app/src/uiAssets.ts` — single runtime path registry for one wall, three decorations, and two share frames.
- `app/src/uiAssets.test.ts` — exact versioned-path and on-disk asset contract.
- `app/src/components/DecorativeSceneImage.tsx` — decorative image semantics and load-failure hiding.
- `app/src/components/DecorativeSceneImage.test.tsx` — registry path, accessibility, and failure isolation.
- `app/public/generated/ui/wall-olive-apartment-v2.webp` — 1254×1254 opaque wall texture.
- `app/public/generated/ui/decor-home-anime-v2.png` — 1254×1254 transparent home decoration.
- `app/public/generated/ui/decor-quiz-anime-v2.png` — 1024×1536 transparent quiz decoration.
- `app/public/generated/ui/decor-result-anime-v2.png` — 1536×1024 transparent result ashtray decoration.
- `app/public/generated/ui/share-frame-standard-anime-v2.webp` — 1080×1440 opaque frame.
- `app/public/generated/ui/share-frame-story-anime-v2.webp` — 1080×1920 opaque frame.

### Modify

- `app/src/pages/ResultPage.tsx` and `.test.tsx` — display-outcome integration, Debug panel, invite guard, preview downloads.
- `app/src/pages/HomePage.tsx` and `.test.tsx` — centralized resilient home decoration.
- `app/src/pages/QuizPage.tsx` and `.test.tsx` — centralized resilient quiz decoration and query characterization.
- `app/src/App.tsx` — expose the registered wall path through `--wall-art-image` with cleanup.
- `app/src/i18n/messages/{zh-CN,zh-TW,ja-JP,en}.json` — five Debug messages.
- `app/src/i18n/i18n.test.ts` and `completeness.test.ts` — IDs, localized samples, and count 166.
- `app/src/theme/themes.css` and `themes.test.ts` — approved tokens, controls, focus, selected state, and reduced motion.
- `app/src/index.css` — wall variable, approved surfaces, Debug panel, and responsive styling.
- `app/src/share/card.ts` and `.test.ts` — registry frames, C palette, readable fallback, preserved independent loading.
- `app/src/release-assets.test.ts` — v2 dimensions, alpha, green-spill, exact final directory, and retired-file checks.
- `app/scripts/audit-dist.mjs` and `.test.mjs` — require v2 files and reject legacy files/research inputs.
- `docs/generated-assets/ashtray-ui-assets.md` — final prompts, source record, dimensions, alpha/green/safe-zone verification.
- `reference/SOURCES.md` and `reference/ASSET_MANIFEST.md` — official episode-1 wall reference metadata.
- `app/README.md` — Debug URL, asset registry, failure behavior, and verification commands.

### Delete after each replacement is live

- `app/src/App.css` — unused Vite scaffold with stale yellow styles.
- `app/public/generated/ui/wall-grime.webp`
- `app/public/generated/ui/decor-home.png`
- `app/public/generated/ui/decor-quiz.png`
- `app/public/generated/ui/decor-result.png`
- `app/public/generated/ui/share-frame-standard.webp`
- `app/public/generated/ui/share-frame-story.webp`

---

### Task 1: Pure Debug Result Resolver

**Files:**
- Create: `app/src/debug/resultPreview.ts`
- Create: `app/src/debug/resultPreview.test.ts`
- Read only: `app/src/core/types.ts`

**Interfaces:**
- Consumes: `RESULT_IDS`, `HiddenId`, and `Outcome` from `app/src/core/types.ts`.
- Produces: `DEBUG_HIDDEN_IDS`, `DEBUG_ENDING_IDS`, `DebugEndingId`, `ResultPreviewResolution`, `parseDebugEnding()`, `buildDebugOutcome()`, and `resolveResultPreview()`.

- [ ] **Step 1: Write the failing pure-function tests**

Create `app/src/debug/resultPreview.test.ts` with this behavior table and all-ID coverage:

```ts
import { describe, expect, it } from 'vitest';

import { RESULT_IDS, type Outcome } from '../core/types';
import {
  DEBUG_ENDING_IDS,
  DEBUG_HIDDEN_IDS,
  buildDebugOutcome,
  parseDebugEnding,
  resolveResultPreview,
} from './resultPreview';

const ACTUAL: Outcome = {
  resultId: 'aru', hidden: null, first: 'aru', second: 'hame',
  firstDistance: 2, gap: 1, clarity: 'medium',
  raw: { D: 1, F: 2, E: 3, C: 4, B: 5, O: 6 },
  normalized: { D: 0, F: 0, E: 1, C: 1, B: -1, O: -1 },
  version: '1.0.0',
};

describe('buildDebugOutcome', () => {
  it.each(RESULT_IDS)('builds regular %s with the next cyclic result', (id) => {
    const index = RESULT_IDS.indexOf(id);
    const outcome = buildDebugOutcome(id);
    expect(outcome).toMatchObject({
      resultId: id,
      hidden: null,
      first: id,
      second: RESULT_IDS[(index + 1) % RESULT_IDS.length],
    });
  });

  it.each(DEBUG_HIDDEN_IDS)('builds hidden %s with yani and yaku', (id) => {
    expect(buildDebugOutcome(id)).toMatchObject({
      resultId: id, hidden: id, first: 'yani', second: 'yaku',
    });
  });

  it.each(DEBUG_ENDING_IDS)('locks zero dimensions and debug metadata for %s', (id) => {
    const outcome = buildDebugOutcome(id);
    expect(outcome).toMatchObject({
      firstDistance: 0,
      gap: 1,
      clarity: 'high',
      raw: { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 },
      normalized: { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 },
      version: 'debug-v1',
    });
    expect(outcome.raw).not.toBe(outcome.normalized);
  });
});

describe('resolveResultPreview', () => {
  it('ignores ending unless debug is exactly 1', () => {
    expect(resolveResultPreview(new URLSearchParams('ending=rentPaid'), ACTUAL))
      .toEqual({ debugEnabled: false, selectedEnding: null, isPreview: false, outcome: ACTUAL });
  });

  it('uses a legal requested ending ahead of the actual outcome', () => {
    const resolved = resolveResultPreview(
      new URLSearchParams('debug=1&ending=rentPaid'), ACTUAL,
    );
    expect(resolved).toMatchObject({
      debugEnabled: true, selectedEnding: 'rentPaid', isPreview: true,
      outcome: { resultId: 'rentPaid' },
    });
  });

  it.each(['', 'ending=bogus'])('falls back to actual for %s', (query) => {
    expect(resolveResultPreview(new URLSearchParams(`debug=1&${query}`), ACTUAL))
      .toEqual({ debugEnabled: true, selectedEnding: null, isPreview: false, outcome: ACTUAL });
  });

  it('uses and selects zeroed yani when debug has no actual outcome', () => {
    const resolved = resolveResultPreview(new URLSearchParams('debug=1'), null);
    expect(resolved).toMatchObject({
      debugEnabled: true, selectedEnding: 'yani', isPreview: true,
      outcome: { resultId: 'yani', version: 'debug-v1' },
    });
  });

  it('uses the same safe yani fallback for an invalid ending without an actual outcome', () => {
    expect(resolveResultPreview(
      new URLSearchParams('debug=1&ending=bogus'), null,
    )).toMatchObject({
      debugEnabled: true, selectedEnding: 'yani', isPreview: true,
      outcome: { resultId: 'yani', version: 'debug-v1' },
    });
  });

  it('does not mutate its query or actual-outcome inputs', () => {
    const params = new URLSearchParams('debug=1&ending=rentPaid&ref=keep');
    const paramsBefore = params.toString();
    const outcomeBefore = structuredClone(ACTUAL);
    resolveResultPreview(params, ACTUAL);
    expect(params.toString()).toBe(paramsBefore);
    expect(ACTUAL).toEqual(outcomeBefore);
  });

  it('keeps a normal no-result request null', () => {
    expect(resolveResultPreview(new URLSearchParams(), null))
      .toEqual({ debugEnabled: false, selectedEnding: null, isPreview: false, outcome: null });
  });
});

it('parses only the eleven approved ending IDs', () => {
  for (const id of DEBUG_ENDING_IDS) expect(parseDebugEnding(id)).toBe(id);
  expect(parseDebugEnding('')).toBeNull();
  expect(parseDebugEnding('landlord<script>')).toBeNull();
  expect(parseDebugEnding(null)).toBeNull();
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run from `app/`:

```powershell
npm test -- src/debug/resultPreview.test.ts
```

Expected: FAIL because `./resultPreview` does not exist.

- [ ] **Step 3: Implement the pure resolver**

Create `app/src/debug/resultPreview.ts`:

```ts
import { RESULT_IDS, type HiddenId, type Outcome, type Scores } from '../core/types';

export const DEBUG_HIDDEN_IDS = [
  'noSmokingDay', 'rentPaid', 'repeater',
] as const satisfies readonly HiddenId[];

export const DEBUG_ENDING_IDS = [
  ...RESULT_IDS, ...DEBUG_HIDDEN_IDS,
] as const;

export type DebugEndingId = (typeof DEBUG_ENDING_IDS)[number];

export interface ResultPreviewResolution {
  debugEnabled: boolean;
  selectedEnding: DebugEndingId | null;
  isPreview: boolean;
  outcome: Outcome | null;
}

const ZERO_SCORES: Scores = { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 };

export function parseDebugEnding(value: string | null): DebugEndingId | null {
  return DEBUG_ENDING_IDS.find((id) => id === value) ?? null;
}

export function buildDebugOutcome(ending: DebugEndingId): Outcome {
  const regularIndex = RESULT_IDS.findIndex((id) => id === ending);
  const regular = regularIndex >= 0;
  return {
    resultId: ending,
    hidden: regular ? null : ending as HiddenId,
    first: regular ? RESULT_IDS[regularIndex] : 'yani',
    second: regular ? RESULT_IDS[(regularIndex + 1) % RESULT_IDS.length] : 'yaku',
    firstDistance: 0,
    gap: 1,
    clarity: 'high',
    raw: { ...ZERO_SCORES },
    normalized: { ...ZERO_SCORES },
    version: 'debug-v1',
  };
}

export function resolveResultPreview(
  params: URLSearchParams,
  actualOutcome: Outcome | null,
): ResultPreviewResolution {
  const debugEnabled = params.get('debug') === '1';
  if (!debugEnabled) {
    return { debugEnabled, selectedEnding: null, isPreview: false, outcome: actualOutcome };
  }

  const selectedEnding = parseDebugEnding(params.get('ending'));
  if (selectedEnding !== null) {
    return {
      debugEnabled,
      selectedEnding,
      isPreview: true,
      outcome: buildDebugOutcome(selectedEnding),
    };
  }

  if (actualOutcome !== null) {
    return { debugEnabled, selectedEnding: null, isPreview: false, outcome: actualOutcome };
  }

  return {
    debugEnabled,
    selectedEnding: 'yani',
    isPreview: true,
    outcome: buildDebugOutcome('yani'),
  };
}
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

```powershell
npm test -- src/debug/resultPreview.test.ts
```

Expected: PASS for all resolver cases.

- [ ] **Step 5: Commit the pure feature**

```powershell
git add app/src/debug/resultPreview.ts app/src/debug/resultPreview.test.ts
git commit -m "feat: add pure debug result resolver"
```

---

### Task 2: Localized Accessible Debug Panel

**Files:**
- Create: `app/src/debug/ResultDebugPanel.tsx`
- Create: `app/src/debug/ResultDebugPanel.test.tsx`
- Modify: `app/src/i18n/messages/zh-CN.json`
- Modify: `app/src/i18n/messages/zh-TW.json`
- Modify: `app/src/i18n/messages/ja-JP.json`
- Modify: `app/src/i18n/messages/en.json`
- Modify: `app/src/i18n/i18n.test.ts`
- Modify: `app/src/i18n/completeness.test.ts`
- Modify: `app/src/index.css`

**Interfaces:**
- Consumes: `DebugEndingId`, `DEBUG_ENDING_IDS`, `Locale`, `t()`, and React Router `useSearchParams()`.
- Produces: `ResultDebugPanel({ locale, selectedEnding, hasActualOutcome })` that changes only `ending` with `{ replace: true }`.

- [ ] **Step 1: Add the five failing localization contracts**

Add these exact IDs to the base-ID test in `app/src/i18n/i18n.test.ts` and change the completeness count from 161 to 166:

```ts
'debug.toggle',
'debug.actual',
'debug.regularGroup',
'debug.hiddenGroup',
'debug.inviteDisabled',
```

Use these exact values in all four JSON catalogs:

| Key | zh-CN | zh-TW | ja-JP | en |
| --- | --- | --- | --- | --- |
| `debug.toggle` | 结局调试 | 結局偵錯 | エンディングデバッグ | Ending debug |
| `debug.actual` | 实际结果 | 實際結果 | 実際の結果 | Actual result |
| `debug.regularGroup` | 常规结局 | 一般結局 | 通常エンディング | Regular endings |
| `debug.hiddenGroup` | 隐藏结局 | 隱藏結局 | 隠しエンディング | Hidden endings |
| `debug.inviteDisabled` | 调试预览不会生成邀请链接。 | 偵錯預覽不會產生邀請連結。 | デバッグプレビューでは招待リンクを作成できません。 | Invite links are disabled in debug previews. |

- [ ] **Step 2: Add failing panel tests**

Create `app/src/debug/ResultDebugPanel.test.tsx`. Render it inside `BrowserRouter` after `window.history.replaceState()` and test:

```ts
it('starts collapsed with an accessible toggle', async () => {
  renderPanel('/zh-CN/result?debug=1&inv=yani', {
    locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
  });
  const toggle = screen.getByRole('button', { name: '结局调试' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
});

it('shows actual plus eight regular and three hidden choices', async () => {
  const user = userEvent.setup();
  renderPanel('/zh-CN/result?debug=1', {
    locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
  });
  await user.click(screen.getByRole('button', { name: '结局调试' }));
  expect(screen.getAllByRole('radio')).toHaveLength(12);
  expect(screen.getByRole('group', { name: '常规结局' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: '隐藏结局' })).toBeInTheDocument();
});

it('sets ending and preserves every other parameter', async () => {
  const user = userEvent.setup();
  renderPanel('/zh-CN/result?debug=1&inv=yani&ref=a%20b&x=1', {
    locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
  });
  await user.click(screen.getByRole('button', { name: '结局调试' }));
  await user.click(screen.getByRole('radio', { name: /准时交租/ }));
  expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
    debug: '1', inv: 'yani', ref: 'a b', x: '1', ending: 'rentPaid',
  });
});

it('removes only ending when actual is selected', async () => {
  const user = userEvent.setup();
  renderPanel('/en/result?debug=1&ending=repeater&ref=keep', {
    locale: 'en', selectedEnding: 'repeater', hasActualOutcome: true,
  });
  await user.click(screen.getByRole('button', { name: 'Ending debug' }));
  await user.click(screen.getByRole('radio', { name: 'Actual result' }));
  expect(window.location.search).toBe('?debug=1&ref=keep');
});

it('selects yani and disables actual when no persisted result exists', async () => {
  const user = userEvent.setup();
  renderPanel('/en/result?debug=1', {
    locale: 'en', selectedEnding: 'yani', hasActualOutcome: false,
  });
  await user.click(screen.getByRole('button', { name: 'Ending debug' }));
  expect(screen.getByRole('radio', { name: 'Actual result' })).toBeDisabled();
  expect(screen.getByRole('radio', { name: /Ashtray/ })).toBeChecked();
});
```

Also loop over four locales and assert no visible text matches `/^debug\./`.

- [ ] **Step 3: Run localization and panel tests to confirm RED**

```powershell
npm test -- src/debug/ResultDebugPanel.test.tsx src/i18n/i18n.test.ts src/i18n/completeness.test.ts
```

Expected: FAIL for the missing component and missing five catalog entries.

- [ ] **Step 4: Implement the panel with native radios**

Create `app/src/debug/ResultDebugPanel.tsx` with this public shape and URL update:

```tsx
import { useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { RESULT_IDS } from '../core/types';
import { t, type Locale } from '../i18n';
import { DEBUG_HIDDEN_IDS, type DebugEndingId } from './resultPreview';

export interface ResultDebugPanelProps {
  locale: Locale;
  selectedEnding: DebugEndingId | null;
  hasActualOutcome: boolean;
}

export function ResultDebugPanel({
  locale,
  selectedEnding,
  hasActualOutcome,
}: ResultDebugPanelProps) {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const optionsId = useId();

  const choose = (ending: DebugEndingId | null) => {
    const next = new URLSearchParams(params);
    if (ending === null) next.delete('ending');
    else next.set('ending', ending);
    setParams(next, { replace: true });
  };

  const endingChoice = (ending: DebugEndingId) => (
    <label className="result-debug-ending" key={ending}>
      <input
        type="radio"
        name="result-debug-ending"
        checked={selectedEnding === ending}
        onChange={() => choose(ending)}
      />
      <span>{t(locale, `result.${ending}.title`)}</span>
    </label>
  );

  return (
    <aside className="result-debug-panel">
      <button
        type="button"
        className="result-debug-toggle"
        aria-expanded={open}
        aria-controls={optionsId}
        onClick={() => setOpen((value) => !value)}
      >
        {t(locale, 'debug.toggle')}
      </button>
      <div id={optionsId} className="result-debug-options" hidden={!open}>
        <label className="result-debug-ending">
          <input
            type="radio"
            name="result-debug-ending"
            checked={selectedEnding === null && hasActualOutcome}
            disabled={!hasActualOutcome}
            onChange={() => choose(null)}
          />
          <span>{t(locale, 'debug.actual')}</span>
        </label>
        <fieldset>
          <legend>{t(locale, 'debug.regularGroup')}</legend>
          {RESULT_IDS.map(endingChoice)}
        </fieldset>
        <fieldset>
          <legend>{t(locale, 'debug.hiddenGroup')}</legend>
          {DEBUG_HIDDEN_IDS.map(endingChoice)}
        </fieldset>
      </div>
    </aside>
  );
}
```

- [ ] **Step 5: Add compact responsive panel styling**

Append scoped rules to `app/src/index.css`:

```css
.result-debug-panel {
  width: min(100%, 28rem);
  margin: 0 0 1rem auto;
  border: 2px solid var(--ink);
  background: var(--paper);
  box-shadow: 4px 4px 0 var(--ink);
}

.result-debug-toggle { width: 100%; text-align: left; }
.result-debug-options { padding: 0.75rem; }
.result-debug-options fieldset { margin: 0.75rem 0 0; border: 2px solid var(--ink); }
.result-debug-ending {
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 0.65rem;
  padding: 0.4rem;
}
```

Do not add animation; the existing reduced-motion rule remains authoritative.

- [ ] **Step 6: Run the focused suite and confirm GREEN**

```powershell
npm test -- src/debug/ResultDebugPanel.test.tsx src/i18n/i18n.test.ts src/i18n/completeness.test.ts
```

Expected: PASS; every catalog has exactly 166 nonblank keys.

- [ ] **Step 7: Commit the panel and messages**

```powershell
git add app/src/debug/ResultDebugPanel.tsx app/src/debug/ResultDebugPanel.test.tsx app/src/i18n/messages/zh-CN.json app/src/i18n/messages/zh-TW.json app/src/i18n/messages/ja-JP.json app/src/i18n/messages/en.json app/src/i18n/i18n.test.ts app/src/i18n/completeness.test.ts app/src/index.css
git commit -m "feat: add localized ending debug panel"
```

---

### Task 3: ResultPage Preview Integration and State Isolation

**Files:**
- Modify: `app/src/pages/ResultPage.tsx`
- Modify: `app/src/pages/ResultPage.test.tsx`
- Modify: `app/src/pages/HomePage.test.tsx`
- Modify: `app/src/pages/QuizPage.test.tsx`
- Modify: `app/README.md`

**Interfaces:**
- Consumes: `resolveResultPreview(params, actualOutcome)`, `ResultDebugPanel`, existing `buildShareText`, `buildInviteUrl`, `loadCardAssets`, and `drawShareCard`.
- Produces: one `outcome` display variable used by every visual/share path, while invite generation accepts only `actualOutcome`.

- [ ] **Step 1: Add failing ResultPage behavior tests**

Import `ARTWORKS` from `../artwork`, `DEBUG_ENDING_IDS` from `../debug/resultPreview`, and `t` from `../i18n`, then extend `app/src/pages/ResultPage.test.tsx` with explicit cases:

```ts
it('does not expose debug controls without the exact gate', async () => {
  saveOutcome();
  renderResult('/zh-CN/result?debug=0&ending=rentPaid');
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
    t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.title`),
  );
  expect(screen.queryByRole('button', { name: t('zh-CN', 'debug.toggle') }))
    .not.toBeInTheDocument();
});

it('opens a requested ending without a persisted result', async () => {
  renderResult('/zh-CN/result?debug=1&ending=rentPaid&inv=landlord');
  expect(await screen.findByRole('heading', {
    name: t('zh-CN', 'result.rentPaid.title'), level: 1,
  })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: t('zh-CN', 'art.rentPaid.alt') }))
    .toHaveAttribute('src', '/generated/artwork/rentPaid.webp');
});

it('uses preview outcome for card assets and filename', async () => {
  const user = userEvent.setup();
  renderResult('/en/result?debug=1&ending=rentPaid');
  await user.click(await screen.findByRole('button', { name: /Download result card 3:4/ }));
  expect(cardMocks.loadCardAssets).toHaveBeenCalledWith('rentPaid', 'standard');
  expect(downloadClicks[0].download).toBe('yanineko-rentPaid-standard.png');
});

it('disables invite for every synthetic preview and explains why', async () => {
  renderResult('/en/result?debug=1');
  const invite = await screen.findByRole('button', { name: /Invite/ });
  expect(invite).toBeDisabled();
  expect(screen.getByText('Invite links are disabled in debug previews.')).toBeVisible();
});

it('changes only URL state and keeps persisted state byte-identical', async () => {
  const user = userEvent.setup();
  saveOutcome();
  saveDraft(DRAFT);
  localStorage.setItem('unrelated', 'keep-me');
  renderResult('/en/result?debug=1&ref=keep');
  await screen.findByRole('heading', { level: 1 });
  const stateSnapshot = () => JSON.stringify({
    answers: useQuizStore.getState().answers,
    index: useQuizStore.getState().index,
    outcome: useQuizStore.getState().outcome,
  });
  const storageSnapshot = () => Array.from({ length: localStorage.length }, (_, index) => {
    const key = localStorage.key(index)!;
    return [key, localStorage.getItem(key)] as const;
  }).sort(([left], [right]) => left.localeCompare(right));
  const beforeStore = stateSnapshot();
  const beforeStorage = storageSnapshot();
  const submit = vi.spyOn(useQuizStore.getState(), 'submit');
  const reset = vi.spyOn(useQuizStore.getState(), 'reset');
  await user.click(await screen.findByRole('button', { name: 'Ending debug' }));
  await user.click(screen.getByRole('radio', { name: 'Still Paying Rent on Time' }));
  expect(stateSnapshot()).toBe(beforeStore);
  expect(storageSnapshot()).toEqual(beforeStorage);
  expect(submit).not.toHaveBeenCalled();
  expect(reset).not.toHaveBeenCalled();
  expect(window.location.search).toContain('ending=rentPaid');
});
```

Add these exact coverage cases for the remaining resolver/UI boundaries:

```ts
it.each(DEBUG_ENDING_IDS)('renders debug ending %s through the normal mapping', async (id) => {
  renderResult(`/en/result?debug=1&ending=${id}`);
  expect(await screen.findByRole('heading', {
    level: 1,
    name: t('en', `result.${id}.title`),
  })).toBeVisible();
  expect(screen.getByRole('img', { name: t('en', `art.${id}.alt`) }))
    .toHaveAttribute('src', ARTWORKS[id].src);
});

it('falls back from an invalid ending to the hydrated actual result', async () => {
  saveOutcome();
  renderResult('/en/result?debug=1&ending=bogus');
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
    t('en', `result.${NORMAL_OUTCOME.resultId}.title`),
  );
  expect(screen.queryByText('bogus')).not.toBeInTheDocument();
});

it('selects the safe yani preview when debug has no persisted result', async () => {
  const user = userEvent.setup();
  renderResult('/en/result?debug=1');
  expect(await screen.findByRole('heading', {
    level: 1,
    name: t('en', 'result.yani.title'),
  })).toBeVisible();
  await user.click(screen.getByRole('button', { name: t('en', 'debug.toggle') }));
  expect(screen.getByRole('radio', { name: t('en', 'result.yani.title') })).toBeChecked();
});

it('restores the real invite after selecting Actual result', async () => {
  const user = userEvent.setup();
  saveOutcome();
  renderResult('/en/result?debug=1&ending=rentPaid&ref=keep');
  const invite = await screen.findByRole('button', { name: t('en', 'share.invite') });
  expect(invite).toBeDisabled();
  await user.click(screen.getByRole('button', { name: t('en', 'debug.toggle') }));
  await user.click(screen.getByRole('radio', { name: t('en', 'debug.actual') }));
  await waitFor(() => expect(invite).toBeEnabled());
  expect(new URLSearchParams(window.location.search).has('ending')).toBe(false);
  expect(new URLSearchParams(window.location.search).get('ref')).toBe('keep');
});
```

- [ ] **Step 2: Add query-preservation characterization tests**

In `HomePage.test.tsx` and the existing Quiz routing describe, use:

```text
?debug=1&ending=rentPaid&inv=yani&ref=keep
```

Assert the four Home locale links, Home→Quiz link, Quiz→Result navigation, and Result→Quiz retest retain the complete query. These tests describe existing routing; they may already pass before production changes. Do not add a result-page locale selector.

- [ ] **Step 3: Run the focused tests and confirm RED where the feature is absent**

```powershell
npm test -- src/pages/ResultPage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx
```

Expected: Debug cases FAIL; existing query-preservation characterization remains GREEN.

- [ ] **Step 4: Resolve the display outcome before the no-result return**

In `ResultPage.tsx`, retain the eight-only `isResultId()` validator for `inv`, then add:

```tsx
const actualOutcome = useQuizStore((state) => state.outcome);
const preview = resolveResultPreview(params, actualOutcome);
const outcome = preview.outcome;
```

Place this before `if (!outcome)`. Do not replace the invitation validator with the 11-ending Debug validator; hidden IDs must remain invalid inviter IDs.

Render the panel only under the exact gate:

```tsx
{preview.debugEnabled && (
  <ResultDebugPanel
    locale={locale}
    selectedEnding={preview.selectedEnding}
    hasActualOutcome={actualOutcome !== null}
  />
)}
```

Place this block as the first child of `.result-dossier`, immediately before `#result-title`. That makes it the right-column top control on desktop and lets it flow full-width above the dossier on mobile; do not place it after the action buttons or outside `result-layout`.

Keep all poster, compatibility, share text, artwork, Canvas options, filename, result copy, runner-up, and six-dimension reads on the display `outcome` variable.

- [ ] **Step 5: Guard invite generation with the real outcome**

Use a visible description and double guard:

```tsx
const inviteDisabled = preview.isPreview || actualOutcome === null;

const copyInvite = async () => {
  if (inviteDisabled || actualOutcome === null) return;
  await copyText(buildInviteUrl(window.location.origin, locale, actualOutcome));
};
```

```tsx
<button
  type="button"
  data-action="secondary"
  disabled={inviteDisabled}
  aria-describedby={inviteDisabled ? 'debug-invite-disabled' : undefined}
  onClick={() => void copyInvite()}
>
  {t(locale, 'share.invite')}
</button>
{inviteDisabled && (
  <p id="debug-invite-disabled" className="debug-invite-note">
    {t(locale, 'debug.inviteDisabled')}
  </p>
)}
```

- [ ] **Step 6: Document local Debug usage**

Add to `app/README.md`:

```markdown
### Ending debug preview

Append `?debug=1` to the result route to expose the local ending chooser. Direct links use
`/:locale/result?debug=1&ending={resultId}` with one of `yani`, `yaku`, `hame`, `kansai`,
`aru`, `imoko`, `tatsuro`, `landlord`, `noSmokingDay`, `rentPaid`, or `repeater`. Debug
selection lives only in the URL, never overwrites saved answers or results, and disables
invite-link generation while a synthetic ending is displayed.
```

- [ ] **Step 7: Run focused and full Debug suites**

```powershell
npm test -- src/debug/resultPreview.test.ts src/debug/ResultDebugPanel.test.tsx src/pages/ResultPage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/i18n/i18n.test.ts src/i18n/completeness.test.ts
```

Expected: PASS; downloads use the selected preview, invitations never use it, and localStorage remains unchanged.

- [ ] **Step 8: Commit the integrated Debug flow**

```powershell
git add app/src/pages/ResultPage.tsx app/src/pages/ResultPage.test.tsx app/src/pages/HomePage.test.tsx app/src/pages/QuizPage.test.tsx app/README.md
git commit -m "feat: enable URL-driven ending previews"
```

---

### Task 4: Generate and Register the Approved V2 Art Pack

**Required implementation skill:** Load and follow the `imagegen` skill before the first image-generation call.

**Files:**
- Create: `app/src/uiAssets.ts`
- Create: `app/src/uiAssets.test.ts`
- Create: six v2 files under `app/public/generated/ui/` listed in File Structure.
- Modify: `app/src/release-assets.test.ts`
- Modify: `docs/generated-assets/ashtray-ui-assets.md`
- Modify: `reference/SOURCES.md`
- Modify: `reference/ASSET_MANIFEST.md`
- Modify: `app/scripts/audit-dist.mjs`

**Interfaces:**
- Produces the type-safe, compile-time readonly `UI_ASSETS` registry consumed by Tasks 5–7.
- Preserves current image dimensions so existing layout geometry and share-card slots remain valid.

- [ ] **Step 1: Run the current baseline before changing art contracts**

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
```

Expected baseline: 23 test files, 212 passed, exactly one `BALANCE_RELEASE` test skipped; all commands exit 0.

- [ ] **Step 2: Write failing registry and release-asset tests**

Create `app/src/uiAssets.test.ts` to expect this exact value and on-disk files:

```ts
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
```

In `release-assets.test.ts`, import `UI_ASSETS` from `./uiAssets`, remove the conflicting file-local `UI_ASSETS` object, and replace the old UI dimension table with registry paths plus unchanged `paper-crumple.webp`:

```ts
const UI_ASSET_DIMENSIONS = new Map<string, readonly [number, number]>([
  [UI_ASSETS.wall, [1254, 1254]],
  [UI_ASSETS.decor.home, [1254, 1254]],
  [UI_ASSETS.decor.quiz, [1024, 1536]],
  [UI_ASSETS.decor.result, [1536, 1024]],
  [UI_ASSETS.shareFrames.standard, [1080, 1440]],
  [UI_ASSETS.shareFrames.story, [1080, 1920]],
  ['/generated/ui/paper-crumple.webp', [1024, 1536]],
]);

const TRANSPARENT_DECORATIONS = Object.values(UI_ASSETS.decor);
```

Update the dimension loop to treat each key as a public URL, not a path relative to `generated/`:

```ts
for (const [publicUrl, expectedDimensions] of UI_ASSET_DIMENSIONS) {
  const path = resolve(PUBLIC_ROOT, publicUrl.slice(1));
  const buffer = readFileSync(path);
  expect(statSync(path).size, publicUrl).toBeGreaterThan(1024);
  expect(readImageDimensions(buffer), publicUrl).toEqual(expectedDimensions);
}
```

Rename the existing `decodeRgbaAlpha` helper to `decodeRgbaPixels`, extend it to retain complete reconstructed pixels, and update `hasTransparentBackgroundAndSubject()` to read alpha from `pixels[(row * width + column) * 4 + 3]`. Then reject visible key green:

```ts
const pixels = new Uint8Array(width * height * 4);
// Inside the decoded-row loop, after reconstructing `row`:
pixels.set(row, rowIndex * rowLength);
// Return pixels with dimensions:
return { width, height, pixels };

function visibleGreenSpillCount(buffer: Buffer): number {
  const { pixels } = decodeRgbaPixels(buffer);
  let count = 0;
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const [red, green, blue, alpha] = pixels.subarray(offset, offset + 4);
    if (alpha > 0 && green > 100 && green > red + 40 && green > blue + 40) count += 1;
  }
  return count;
}
```

For each v2 decoration, assert all four corners have alpha 0, some subject pixels have alpha > 0, and `visibleGreenSpillCount(buffer) === 0`.

- [ ] **Step 3: Run tests and confirm RED**

```powershell
npm test -- src/uiAssets.test.ts src/release-assets.test.ts
```

Expected: FAIL because `uiAssets.ts` and all six v2 files are missing.

- [ ] **Step 4: Add the registry before generating files**

Create `app/src/uiAssets.ts`:

```ts
export const UI_ASSETS = {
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
} as const;

export type SceneDecorId = keyof typeof UI_ASSETS.decor;
```

Run the focused tests again. Expected: module errors disappear; failures now name the six missing files.

- [ ] **Step 5: Acquire and record the official wall reference as research-only**

Save the official episode-1 fifth still to ignored research storage only:

```powershell
Invoke-WebRequest `
  -Uri 'https://yanineko-anime.com/wp/wp-content/uploads/2026/07/yanineko_01-05.jpg' `
  -OutFile 'reference/yanineko/assets/yanineko_01-05.jpg'
Get-FileHash -Algorithm SHA256 'reference/yanineko/assets/yanineko_01-05.jpg'
```

Record the direct URL, access date `2026-08-06`, byte size, and computed lowercase SHA-256 in `reference/ASSET_MANIFEST.md`; add the official story/still URL to `reference/SOURCES.md`. Add the computed hash to both `RESEARCH_ASSET_HASHES` in `release-assets.test.ts` and `forbiddenHashes` in `audit-dist.mjs`. Never copy this JPG to `app/public/`.

Inspect the downloaded JPG once with `view_image` at original detail before passing it to ImageGen. Its role is **material/color reference only**, never an edit target or composition template.

- [ ] **Step 6: Generate and approve the wall texture**

Create the ignored working directories first:

```powershell
New-Item -ItemType Directory -Force '.superpowers/art-refresh/raw', '.superpowers/art-refresh/keyed', 'app/public/generated/ui' | Out-Null
```

Call built-in ImageGen once with `referenced_image_paths` set only to `reference/yanineko/assets/yanineko_01-05.jpg`; omit `num_last_images_to_include`. Use this normalized prompt:

```text
Use case: stylized-concept
Asset type: seamless website apartment-wall texture
Input image: official episode still, material and color reference only
Create an original front-facing seamless anime apartment wall texture, not a copy of the reference composition. Dirty olive plaster #74745e, deep olive water and nicotine shadows #4c4f3d, sparse faded highlights #9b987d, dark brown wooden battens #49372c, water streaks, scraped repairs, soot smears, low-frequency quiet center, thick hand-painted anime background shapes, subtle risograph grain and slight print misregistration. No characters, furniture, cigarette objects, text, logo, brand, watermark, camera perspective, or recognizable copied marks.
```

Copy the selected file from the exact path returned by ImageGen into `.superpowers/art-refresh/raw/wall-source.png`; do not invent or rely on a destination argument to ImageGen. Final size conversion happens in Step 8. Inspect the raw selection at original detail with `view_image`: the center must remain readable, the batten/stains must feel structural, and no region may reproduce the official still literally.

- [ ] **Step 7: Generate each transparent decoration independently**

Use one built-in ImageGen call per prompt. These are new generations, so omit both image-reference mechanisms. Always request a perfectly flat `#00ff00` background with generous padding and no cast shadow, reflection, text, or watermark:

```text
Use case: stylized-concept
Asset type: transparent-ready home-page anime prop overlay
HOME: Original lower-right anime prop cluster: three extinguished generic cigarette butts, cool gray ash, a faded cup-bottom ring, a torn old-paper corner, thick black outlines, simplified cel-shaded geometry, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, realism, photography, metal reflections, or ground shadow.
```

```text
Use case: stylized-concept
Asset type: transparent-ready quiz-page anime prop overlay
QUIZ: Original tall left-side anime prop cluster: one crushed extinguished generic cigarette butt, crescent ash, two simple scorch rings and torn blank receipt scraps, thick black outlines, simplified cel-shaded geometry, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, realism, photography, reflections, or ground shadow.
```

```text
Use case: stylized-concept
Asset type: transparent-ready result-page anime ashtray overlay
RESULT: Original bottom-right exaggerated cheap ceramic anime ashtray, chunky asymmetrical silhouette, two extinguished generic cigarette butts and cool ash, one flat cup stain, thick black outlines, simplified cel shading and deliberately non-realistic highlights, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, metal realism, photography, reflections, or ground shadow.
```

After inspecting each candidate, copy the selected file from its exact ImageGen return path to these ignored working paths:

```text
.superpowers/art-refresh/raw/decor-home-green.png
.superpowers/art-refresh/raw/decor-quiz-green.png
.superpowers/art-refresh/raw/decor-result-green.png
```

Use the bundled workspace Python and the skill-provided chroma-removal helper for each exact pair. Write keyed intermediates under ignored storage; final sizing happens afterward:

```powershell
$assetPython = 'X:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
& $assetPython 'X:/Users/Administrator/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py' `
  --input '.superpowers/art-refresh/raw/decor-home-green.png' `
  --out '.superpowers/art-refresh/keyed/decor-home.png' `
  --auto-key border --soft-matte `
  --transparent-threshold 12 --opaque-threshold 220 `
  --edge-contract 1 --despill --force
```

```powershell
$assetPython = 'X:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
& $assetPython 'X:/Users/Administrator/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py' `
  --input '.superpowers/art-refresh/raw/decor-quiz-green.png' `
  --out '.superpowers/art-refresh/keyed/decor-quiz.png' `
  --auto-key border --soft-matte `
  --transparent-threshold 12 --opaque-threshold 220 `
  --edge-contract 1 --despill --force
```

```powershell
$assetPython = 'X:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
& $assetPython 'X:/Users/Administrator/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py' `
  --input '.superpowers/art-refresh/raw/decor-result-green.png' `
  --out '.superpowers/art-refresh/keyed/decor-result.png' `
  --auto-key border --soft-matte `
  --transparent-threshold 12 --opaque-threshold 220 `
  --edge-contract 1 --despill --force
```

Inspect each keyed intermediate with `view_image`. Reject and regenerate any realistic metal, flame/ember, brand-like mark, text, opaque corner, missing subject, green fringe, or composition that does not match its page-side placement. If chroma removal remains invalid after one simplified regeneration, stop for user direction; do not silently switch to the API-key CLI/native-transparency path.

- [ ] **Step 8: Generate both complete share frames independently**

Use one built-in ImageGen call per aspect ratio, omitting both image-reference mechanisms:

```text
Use case: stylized-concept
Asset type: complete 3:4 share-card raster frame
STANDARD 3:4: Original complete 1080x1440 anime share-card frame. Dirty olive apartment plaster edge #74745e, dark brown wooden batten accents #49372c, old-paper central sheet #e8dfc8, roasted-brown #6f452f stamps without letters, thick-outline cel-art extinguished butts, cool ash, cup rings and one tiny exaggerated ceramic ashtray restricted to the outer edges. Keep the title, dimension bars, artwork slot, URL and bottom disclaimer zones calm and empty. Risograph grain and slight misregistration. No characters, readable text, logo, brand, watermark, burning cigarette, photo realism, or copied official composition.
```

```text
Use case: stylized-concept
Asset type: complete 9:16 story share-card raster frame
STORY 9:16: Original complete 1080x1920 anime story share-card frame using the same dirty olive apartment plaster, dark wood, old paper, roasted-brown unlettered stamps, thick-outline cel-art extinguished butts, ash, cup rings and tiny exaggerated ceramic ashtray only at outer edges. Keep the central 65 percent and bottom 30 percent calm for localized text and disclaimers, with no horizontal seam. Risograph grain and slight misregistration. No characters, readable text, logo, brand, watermark, burning cigarette, photo realism, or copied official composition.
```

Copy the selected files from the exact paths returned by ImageGen to `.superpowers/art-refresh/raw/share-frame-standard-source.png` and `.superpowers/art-refresh/raw/share-frame-story-source.png`.

Normalize all six approved sources with the bundled Pillow runtime in one PowerShell session. `ImageOps.fit` is acceptable only after each raw candidate already matches its requested aspect ratio; reject and regenerate a wrong-ratio candidate instead of stretching a composition:

```powershell
$assetPython = 'X:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
$normalizeCode = @'
from pathlib import Path
from PIL import Image, ImageOps
import sys

source, target, width, height = sys.argv[1:]
suffix = Path(target).suffix.lower()
mode = 'RGBA' if suffix == '.png' else 'RGB'
with Image.open(source) as opened:
    image = ImageOps.fit(
        opened.convert(mode),
        (int(width), int(height)),
        method=Image.Resampling.LANCZOS,
    )
if suffix == '.png':
    image.save(target, optimize=True)
else:
    image.save(target, 'WEBP', quality=92, method=6)
'@

& $assetPython -c $normalizeCode '.superpowers/art-refresh/raw/wall-source.png' 'app/public/generated/ui/wall-olive-apartment-v2.webp' 1254 1254
& $assetPython -c $normalizeCode '.superpowers/art-refresh/keyed/decor-home.png' 'app/public/generated/ui/decor-home-anime-v2.png' 1254 1254
& $assetPython -c $normalizeCode '.superpowers/art-refresh/keyed/decor-quiz.png' 'app/public/generated/ui/decor-quiz-anime-v2.png' 1024 1536
& $assetPython -c $normalizeCode '.superpowers/art-refresh/keyed/decor-result.png' 'app/public/generated/ui/decor-result-anime-v2.png' 1536 1024
& $assetPython -c $normalizeCode '.superpowers/art-refresh/raw/share-frame-standard-source.png' 'app/public/generated/ui/share-frame-standard-anime-v2.webp' 1080 1440
& $assetPython -c $normalizeCode '.superpowers/art-refresh/raw/share-frame-story-source.png' 'app/public/generated/ui/share-frame-story-anime-v2.webp' 1080 1920
```

Inspect the wall, all three final transparent PNGs, and both final WebPs with `view_image` at original detail. Reject share frames whose decoration enters the existing title, artwork, six bars, URL, or disclaimer safe zones.

- [ ] **Step 9: Record the generated art accurately**

Update `docs/generated-assets/ashtray-ui-assets.md` with a new current-release table for all six v2 files, the final prompts above, generation date `2026-08-06`, exact dimensions/formats, the official still as non-published research only, actual transparent-corner/green-spill results, and safe-zone inspection. Preserve the existing character-art rights section unchanged. Mark the six old UI files as superseded pending removal in Tasks 5–7.

- [ ] **Step 10: Run focused asset tests and confirm GREEN**

```powershell
npm test -- src/uiAssets.test.ts src/release-assets.test.ts
```

Expected: PASS; every v2 file exists at the exact size, all three PNGs have transparent corners and visible subjects, and green-spill count is zero.

- [ ] **Step 11: Commit the reviewed art pack and registry**

```powershell
git add app/src/uiAssets.ts app/src/uiAssets.test.ts app/src/release-assets.test.ts app/public/generated/ui/wall-olive-apartment-v2.webp app/public/generated/ui/decor-home-anime-v2.png app/public/generated/ui/decor-quiz-anime-v2.png app/public/generated/ui/decor-result-anime-v2.png app/public/generated/ui/share-frame-standard-anime-v2.webp app/public/generated/ui/share-frame-story-anime-v2.webp docs/generated-assets/ashtray-ui-assets.md reference/SOURCES.md reference/ASSET_MANIFEST.md app/scripts/audit-dist.mjs
git commit -m "art: add olive apartment and anime smoking props"
```

Do not stage the ignored official JPG or raw green-screen outputs.

---

### Task 5: Resilient Scene Decorations and Page Migration

**Files:**
- Create: `app/src/components/DecorativeSceneImage.tsx`
- Create: `app/src/components/DecorativeSceneImage.test.tsx`
- Modify: `app/src/pages/HomePage.tsx` and `.test.tsx`
- Modify: `app/src/pages/QuizPage.tsx` and `.test.tsx`
- Modify: `app/src/pages/ResultPage.tsx` and `.test.tsx`
- Modify: `app/src/release-assets.test.ts`
- Modify: `app/scripts/audit-dist.mjs`
- Delete: `app/public/generated/ui/decor-home.png`
- Delete: `app/public/generated/ui/decor-quiz.png`
- Delete: `app/public/generated/ui/decor-result.png`

**Interfaces:**
- Consumes: `SceneDecorId` and `UI_ASSETS.decor` from Task 4.
- Produces: `DecorativeSceneImage({ scene, className })`, which owns empty alt text, `aria-hidden`, and failure removal.

- [ ] **Step 1: Write failing component and page tests**

Create `app/src/components/DecorativeSceneImage.test.tsx`:

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { UI_ASSETS } from '../uiAssets';
import { DecorativeSceneImage } from './DecorativeSceneImage';

it('renders the registered decoration as accessibility-hidden', () => {
  const { container } = render(
    <DecorativeSceneImage scene="result" className="result-decor" />,
  );
  const image = container.querySelector('img');
  expect(image).toHaveAttribute('src', UI_ASSETS.decor.result);
  expect(image).toHaveAttribute('alt', '');
  expect(image).toHaveAttribute('aria-hidden', 'true');
  expect(image).toHaveClass('scene-decor', 'result-decor');
});

it('removes only the failed decoration', () => {
  const { container } = render(
    <div><span>resident copy</span><DecorativeSceneImage scene="home" className="home-decor" /></div>,
  );
  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByText('resident copy')).toBeVisible();
});
```

Update each page test to expect its v2 `UI_ASSETS.decor.*` path. Fire an `error` event on the decoration and assert the page’s principal content remains: Home title/start link, Quiz fieldset/radios, and Result heading/actions.

- [ ] **Step 2: Run the focused tests and confirm RED**

```powershell
npm test -- src/components/DecorativeSceneImage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/pages/ResultPage.test.tsx
```

Expected: FAIL because the component does not exist and pages still reference legacy paths.

- [ ] **Step 3: Implement the single-purpose decoration component**

Create `app/src/components/DecorativeSceneImage.tsx`:

```tsx
import { useState } from 'react';
import { UI_ASSETS, type SceneDecorId } from '../uiAssets';

export interface DecorativeSceneImageProps {
  scene: SceneDecorId;
  className: string;
}

export function DecorativeSceneImage({ scene, className }: DecorativeSceneImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      className={`scene-decor ${className}`}
      src={UI_ASSETS.decor[scene]}
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}
```

- [ ] **Step 4: Replace all three page-local image tags**

Use these exact calls:

```tsx
<DecorativeSceneImage scene="home" className="home-decor" />
<DecorativeSceneImage scene="quiz" className="quiz-decor" />
<DecorativeSceneImage scene="result" className="result-decor" />
```

Do not change their positioning classes or surrounding layouts.

- [ ] **Step 5: Remove the three retired decoration files and harden release gates**

After verifying the three runtime references point to v2 files:

```powershell
git rm -- app/public/generated/ui/decor-home.png app/public/generated/ui/decor-quiz.png app/public/generated/ui/decor-result.png
```

Replace those three paths in `audit-dist.mjs` `requiredReleaseFiles`. Add this exact retired list to `release-assets.test.ts` and assert each path is absent:

```ts
const RETIRED_DECORATIONS = [
  'ui/decor-home.png',
  'ui/decor-quiz.png',
  'ui/decor-result.png',
] as const;
```

- [ ] **Step 6: Run focused tests, build, and dist audit**

```powershell
npm test -- src/components/DecorativeSceneImage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/pages/ResultPage.test.tsx src/release-assets.test.ts scripts/audit-dist.test.mjs
npm run build
npm run audit:dist
```

Expected: all commands exit 0; dist requires only v2 page decorations.

- [ ] **Step 7: Commit the resilient page migration**

```powershell
git add app/src/components/DecorativeSceneImage.tsx app/src/components/DecorativeSceneImage.test.tsx app/src/pages/HomePage.tsx app/src/pages/HomePage.test.tsx app/src/pages/QuizPage.tsx app/src/pages/QuizPage.test.tsx app/src/pages/ResultPage.tsx app/src/pages/ResultPage.test.tsx app/src/release-assets.test.ts app/scripts/audit-dist.mjs
git commit -m "feat: centralize resilient scene decorations"
```

---

### Task 6: Dirty-Olive Wall and Roasted-Brown Interactive Palette

**Files:**
- Modify: `app/src/App.tsx`
- Modify: `app/src/index.css`
- Modify: `app/src/theme/themes.css`
- Modify: `app/src/theme/themes.test.ts`
- Modify: `app/src/pages/QuizPage.test.tsx`
- Modify: `app/src/release-assets.test.ts`
- Modify: `app/scripts/audit-dist.mjs`
- Delete: `app/src/App.css`
- Delete: `app/public/generated/ui/wall-grime.webp`

**Interfaces:**
- Consumes: `UI_ASSETS.wall` from Task 4.
- Produces: root custom property `--wall-art-image`, the approved semantic tokens, and CSS fallback wall color.

- [ ] **Step 1: Write the failing wall and palette contracts**

Update `themes.test.ts` to require this exact token set and to reject old yellow constants:

```css
:root {
  --wall: #74745e;
  --wall-shadow: #4c4f3d;
  --wall-highlight: #9b987d;
  --wood: #49372c;
  --paper: #e8dfc8;
  --ink: #171a16;
  --accent: #6f452f;
  --accent-ink: #fff2de;
  --selected: #b0a589;
  --warn: #49372c;
  --card-radius: 2px;
}
```

Assert:

```ts
expect(`${themesCss}\n${indexCss}`).not.toMatch(/#e7dd53|#fff4b3/i);
expect(indexCss).toContain('background-color: var(--wall);');
expect(indexCss).toContain('background-image: var(--wall-art-image, none);');
expect(indexCss).toMatch(/\[data-action='primary'\][\s\S]*?background: var\(--accent\)[\s\S]*?color: var\(--accent-ink\)/);
expect(indexCss).toMatch(/\[data-action='secondary'\][\s\S]*?background: var\(--selected\)[\s\S]*?color: var\(--ink\)/);
```

Keep the current 44px, selected color+thick border+stamp, responsive layout, and reduced-motion assertions. Strengthen focus to assert both a light outline and dark outer ring.

In the existing `runtime document effects` test in `QuizPage.test.tsx`, assert after render:

```ts
expect(document.documentElement.style.getPropertyValue('--wall-art-image'))
  .toBe(`url("${UI_ASSETS.wall}")`);
```

Add cleanup in `beforeEach`:

```ts
document.documentElement.style.removeProperty('--wall-art-image');
```

- [ ] **Step 2: Run the style and runtime tests to confirm RED**

```powershell
npm test -- src/theme/themes.test.ts src/pages/QuizPage.test.tsx
```

Expected: FAIL on old palette, hard-coded wall URL, and missing root property.

- [ ] **Step 3: Inject the registered wall path with cleanup**

In `RuntimeDocument` in `App.tsx`, add an independent effect:

```tsx
useEffect(() => {
  const root = document.documentElement;
  root.style.setProperty('--wall-art-image', `url("${UI_ASSETS.wall}")`);
  return () => root.style.removeProperty('--wall-art-image');
}, []);
```

Import `UI_ASSETS` from `./uiAssets`. Do not put the v2 path in CSS.

- [ ] **Step 4: Apply the approved CSS semantics**

Replace the root variables in `themes.css` with the exact token block from Step 1. In `index.css`:

```css
body {
  background-color: var(--wall);
  background-image: var(--wall-art-image, none);
  background-position: center top;
  background-size: 78.375rem 78.375rem;
  background-repeat: repeat;
  background-attachment: fixed;
}

button {
  background: var(--accent);
  color: var(--accent-ink);
}

[data-action='primary'] {
  background: var(--accent) !important;
  color: var(--accent-ink);
}

[data-action='secondary'] {
  background: var(--selected);
  color: var(--ink);
}
```

Change `.quiz-progress-ticket`, `.option-mark`, `.character-name`, and `.compare-ticket` to `background: var(--selected); color: var(--ink);`. This keeps ordinary Quiz Back/Next/Finish and the Debug toggle roasted brown while noninteractive tickets remain light.

Use high-contrast two-layer focus without yellow:

```css
:focus-visible,
label.option:has(input:focus-visible) {
  outline: 3px solid var(--paper);
  outline-offset: 2px;
  box-shadow: 0 0 0 5px var(--ink);
}
```

Keep disabled opacity and the existing reduced-motion block. Add hover brightness and a 2px pressed shadow shift only for enabled controls.

- [ ] **Step 5: Delete unused/stale sources and retire the old wall**

Confirm `App.css` has no import, then remove exact targets:

```powershell
git rm -- app/src/App.css app/public/generated/ui/wall-grime.webp
```

Change the wall entry in `audit-dist.mjs` to `generated/ui/wall-olive-apartment-v2.webp`. Extend release tests to assert `ui/wall-grime.webp` is absent.

- [ ] **Step 6: Run style, page, release, build, and audit checks**

```powershell
npm test -- src/theme/themes.test.ts src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/pages/ResultPage.test.tsx src/release-assets.test.ts scripts/audit-dist.test.mjs
npm run lint
npm run build
npm run audit:dist
```

Expected: all commands exit 0; source CSS contains no old yellow; the root wall variable uses the v2 path; dist contains no `wall-grime.webp`.

- [ ] **Step 7: Commit the approved palette**

```powershell
git add app/src/App.tsx app/src/index.css app/src/theme/themes.css app/src/theme/themes.test.ts app/src/pages/QuizPage.test.tsx app/src/release-assets.test.ts app/scripts/audit-dist.mjs
git commit -m "style: apply olive and coffee-brown palette"
```

---

### Task 7: Share-Card V2 Frames, Palette, and Readable Fallback

**Files:**
- Modify: `app/src/share/card.ts`
- Modify: `app/src/share/card.test.ts`
- Modify: `app/src/pages/ResultPage.test.tsx`
- Modify: `app/src/release-assets.test.ts`
- Modify: `app/scripts/audit-dist.mjs`
- Modify: `app/scripts/audit-dist.test.mjs`
- Modify: `docs/generated-assets/ashtray-ui-assets.md`
- Modify: `app/README.md`
- Delete: `app/public/generated/ui/share-frame-standard.webp`
- Delete: `app/public/generated/ui/share-frame-story.webp`

**Interfaces:**
- Consumes: `UI_ASSETS.shareFrames.standard/story`.
- Preserves: `loadCardAssets(resultId, size): Promise<CardAssets>`, `drawShareCard(ctx, opts, assets): void`, `CardAssets`, `CardOpts`, `CARD_SIZES`, successful-item caching, and failed-item retry.

- [ ] **Step 1: Write failing frame and fallback tests**

Update `card.test.ts` to expect:

```ts
expect(requestedSources).toEqual([
  UI_ASSETS.shareFrames.story,
  ARTWORKS.aru.src,
]);
```

For missing images, assert this draw order and palette:

```ts
expect(calls[0]).toMatchObject({
  fn: 'fillRect', args: [0, 0, 1080, 1440], fillStyle: '#74745E',
});
expect(calls[1]).toMatchObject({
  fn: 'fillRect', args: [40, 40, 1000, 1360], fillStyle: '#E8DFC8',
});
expect(calls.some((call) => call.fillStyle === '#B0A589')).toBe(true);
expect(calls.every((call) => call.fillStyle !== '#E7DD53')).toBe(true);
```

Keep current localized text, safe-area, comparison, dimensions, determinism, cache, retry, and download tests. Add one loader test where the frame succeeds and artwork fails, and one where artwork succeeds and frame fails; each returned object must keep the fulfilled item.

In the existing ResultPage test `draws with the current locale, single palette, base URL and valid inviter`, change the first Canvas `fillRect` expectation from `fillStyle: '#FFF4B3'` to `fillStyle: '#74745E'`. Keep its localized title, compatibility, base-URL, and inviter assertions unchanged.

In `audit-dist.test.mjs`, add a case that includes an otherwise complete dist plus one retired legacy UI filename and expects `retired legacy UI asset` in the failure output.

- [ ] **Step 2: Run the focused tests and confirm RED**

```powershell
npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx src/release-assets.test.ts scripts/audit-dist.test.mjs
```

Expected: FAIL on old frame paths, old Canvas yellow, and missing retired-asset audit rule.

- [ ] **Step 3: Consume the central frame registry and approved Canvas palette**

In `share/card.ts`, remove the local `SHARE_FRAMES` constant, import `UI_ASSETS`, and use:

```ts
const COLORS = {
  bg: '#74745E',
  paper: '#E8DFC8',
  ink: '#171A16',
  accent: '#B0A589',
  warn: '#6F452F',
} as const;
```

```ts
loadImage(UI_ASSETS.shareFrames[size])
```

Draw the fallback paper before optional artwork so it cannot cover the character:

```ts
ctx.fillStyle = colors.bg;
ctx.fillRect(0, 0, w, h);
if (assets.frame !== undefined) {
  ctx.drawImage(assets.frame, 0, 0, w, h);
} else {
  ctx.fillStyle = colors.paper;
  ctx.fillRect(40, 40, w - 80, h - 80);
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);
}
if (assets.artwork !== undefined) {
  const slot = ARTWORK_SLOTS[opts.size];
  ctx.drawImage(assets.artwork, slot.x, slot.y, slot.w, slot.h);
}
```

Do not change text/URL/disclosure positions or the `Promise.allSettled`/cache logic.

- [ ] **Step 4: Remove old frames and make release output exact**

```powershell
git rm -- app/public/generated/ui/share-frame-standard.webp app/public/generated/ui/share-frame-story.webp
```

Switch the two required paths in `audit-dist.mjs`. Add all six retired paths to a `retiredLegacyUiPaths` set and fail when any dist relative path exactly matches:

```js
const retiredLegacyUiPaths = new Set([
  'generated/ui/wall-grime.webp',
  'generated/ui/decor-home.png',
  'generated/ui/decor-quiz.png',
  'generated/ui/decor-result.png',
  'generated/ui/share-frame-standard.webp',
  'generated/ui/share-frame-story.webp',
]);
```

In `release-assets.test.ts`, assert `public/generated/ui/` contains exactly these seven files after sorting:

```ts
[
  'decor-home-anime-v2.png',
  'decor-quiz-anime-v2.png',
  'decor-result-anime-v2.png',
  'paper-crumple.webp',
  'share-frame-standard-anime-v2.webp',
  'share-frame-story-anime-v2.webp',
  'wall-olive-apartment-v2.webp',
]
```

The required release-file count remains 20: `index.html`, 12 artwork files, and 7 UI files.

- [ ] **Step 5: Finalize generated-asset and README records**

In `docs/generated-assets/ashtray-ui-assets.md`, change the v2 table from “pending runtime migration” to current release and mark old six files removed. In `app/README.md`, list the seven final UI files, `UI_ASSETS` as the path authority, decoration/frame failure behavior, and the exact commands in Task 8.

- [ ] **Step 6: Run share, release, build, and audit checks**

```powershell
npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx src/release-assets.test.ts scripts/audit-dist.test.mjs
npm run build
npm run audit:dist
```

Expected: all commands exit 0; frames load from v2 paths; no-image cards remain readable; dist has 20/20 required files and no retired UI file.

- [ ] **Step 7: Commit the share/release migration**

```powershell
git add app/src/share/card.ts app/src/share/card.test.ts app/src/pages/ResultPage.test.tsx app/src/release-assets.test.ts app/scripts/audit-dist.mjs app/scripts/audit-dist.test.mjs docs/generated-assets/ashtray-ui-assets.md app/README.md
git commit -m "feat: migrate share cards to anime UI frames"
```

---

### Task 8: Full Regression, Browser Acceptance, and Final Handoff

**Files:**
- Verify: all files changed in Tasks 1–7.
- Modify only when a failed check identifies a scoped defect; add the regression test before each fix.

**Interfaces:**
- Consumes the complete Debug, UI registry, generated art, page, CSS, share, release, and audit work.
- Produces an evidence-backed clean branch ready for review; no new feature surface.

- [ ] **Step 1: Run all targeted suites together**

```powershell
npm test -- src/debug/resultPreview.test.ts src/debug/ResultDebugPanel.test.tsx src/pages/ResultPage.test.tsx src/uiAssets.test.ts src/components/DecorativeSceneImage.test.tsx src/pages/HomePage.test.tsx src/pages/QuizPage.test.tsx src/share/card.test.ts src/theme/themes.test.ts src/i18n/i18n.test.ts src/i18n/completeness.test.ts src/release-assets.test.ts scripts/audit-dist.test.mjs
```

Expected: exit 0 with no unexpected skip.

- [ ] **Step 2: Run every automated gate**

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
$implementationBase = git log -1 --format=%H -- ':(top)docs/superpowers/plans/2026-08-06-debug-art-refresh.md'
git diff --check "$implementationBase..HEAD"
```

Expected: all exit 0. The final command checks every committed implementation change since this plan's own commit, while the first `git diff --check` covers any working-tree remainder. The full suite may contain exactly the existing one skipped `BALANCE_RELEASE` exhaustive test; no other skip is allowed.

- [ ] **Step 3: Inspect every release image at original detail**

Use `view_image` on the wall, three transparent decorations, and both share frames. Confirm:

- wall has dirty-olive plaster, dark wood, water/nicotine staining, low-frequency reading space, and no copied screenshot composition;
- every smoking prop is extinguished, thick-outline cel art with no realistic reflection, brand, readable text, flame, or ember;
- result ashtray is clearly exaggerated ceramic/anime rather than metal/photo-realistic;
- transparent PNG corners are clean with no visible green fringe;
- frame centers and bottom disclaimer zones remain calm.

- [ ] **Step 4: Start the production preview for browser acceptance**

```powershell
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Run this as a long-lived process and confirm its output names port 4173 before opening the browser. If strict-port startup fails, inspect the listener and stop it only when it is a known stale preview from this worktree; do not kill an unknown process or accept Vite's automatic port drift. Use the in-app browser at `http://127.0.0.1:4173/` only after the new preview is confirmed.

- [ ] **Step 5: Verify responsive layout and all 11 ending previews**

At 360×800, 768×1024, and 1280×720 inspect Home, Quiz unselected, Quiz selected, and every ID:

```text
yani yaku hame kansai aru imoko tatsuro landlord noSmokingDay rentPaid repeater
```

Use `/:locale/result?debug=1&ending={ending-id}`. Also inspect:

```text
/zh-CN/result?debug=1
/zh-CN/result?debug=1&ending=bogus
/zh-CN/result?debug=1&ending=yani&inv=landlord
/zh-CN/result?ending=rentPaid
```

Confirm `document.documentElement.scrollWidth <= window.innerWidth`, no clipped buttons, no artwork/body overlap, and invalid raw IDs never appear as text.

- [ ] **Step 6: Verify computed palette and keyboard behavior**

In browser evaluation assert:

```js
getComputedStyle(document.body).backgroundColor === 'rgb(116, 116, 94)'
getComputedStyle(document.querySelector('[data-action="primary"]')).backgroundColor === 'rgb(111, 69, 47)'
getComputedStyle(document.querySelector('[data-action="primary"]')).color === 'rgb(255, 242, 222)'
```

Complete Quiz and the Debug chooser using Tab, Space, and Enter. Confirm focus has both light and dark rings, all targets remain at least 44px, the five Debug strings localize in `zh-CN`, `zh-TW`, `ja-JP`, and `en`, and reduced-motion emulation removes paper movement.

- [ ] **Step 7: Verify downloads and failure recovery**

Download 3:4 and 9:16 cards for one regular and one hidden Debug ending. Inspect the 1080×1440 and 1080×1920 PNGs with `view_image`: title, character, bars, URL, and all disclaimers must clear the anime ash frame. Trigger decoration/frame failures in tests or browser request blocking and confirm page copy stays laid out, text fallback cards download, buttons re-enable, and a second attempt can retry failed assets.

- [ ] **Step 8: Audit the branch and commit only scoped verification fixes**

```powershell
git status --short --branch
git log --oneline --decorate -12
```

Expected: no uncommitted files after successful acceptance. If a scoped defect is found, return to the earlier task that owns that behavior, add its named regression test, apply the minimal fix, rerun that task's exact command, and use that task's explicit `git add` list with commit message `fix: address debug art acceptance`.

Do not merge, push, or delete the worktree without a separate user request.
