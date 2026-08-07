# Framed Result Card Titles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the localized character name and localized “今天也在…” result title to the single downloaded result image, while framing both the artwork and footer like the existing test-page cards and visually integrating the QR ticket.

**Architecture:** Keep the existing synchronous Canvas renderer and 1080×1920 output. Draw the existing story frame first, then two inset page-style panels: a selected-paper poster panel containing the 3:4 artwork, and a paper dossier panel containing the two-level heading, body, QR ticket, and three disclosures. Reuse `ARTWORKS[resultId].characterKey`, existing result-title/body keys, the current QR matrix generator, and the approved theme palette; add no new media assets.

**Tech Stack:** React 18, TypeScript 6, Canvas 2D, `qrcode`, Vitest, Testing Library, Vite.

## Global Constraints

- Work directly on the user-authorized dirty `main` branch; preserve unrelated Recharts, audit, localization, and documentation edits.
- Keep exactly one 1080×1920 result-image download button and the configurable `VITE_RESULT_CARD_RETURN_URL` behavior.
- Keep the artwork as the largest visual region and preserve its exact 3:4 ratio without cropping or stretching.
- Keep all four locales, all 11 outcomes, and all three required disclosures visible and inside the card.
- Use only existing `ARTWORKS`, `UI_ASSETS`, localized strings, and Canvas primitives; add no new raster, SVG, backend, tracking, or account behavior.
- Do not stage or commit this shared dirty working tree unless the user separately asks.

---

### Task 1: Lock the new Canvas contract with failing tests

**Files:**
- Modify: `src/share/card.test.ts`
- Modify: `src/pages/ResultPage.test.tsx`

**Interfaces:**
- Consumes: `drawShareCard(ctx, { size, locale, outcome, url }, assets)` and the real i18n/artwork maps.
- Produces: behavior tests for inset artwork geometry, two localized titles, QR ticket framing, multilingual bounds, and the real ResultPage download path.

- [x] **Step 1: Replace the old full-bleed artwork assertion with the inset poster-card contract**

```ts
expect(imageCalls).toEqual([
  [frame, 0, 0, 1080, 1920],
  [artwork, 108, 69, 888, 1184],
]);
expect(strokeRects).toEqual(expect.arrayContaining([
  [60, 36, 984, 1250],
  [36, 1322, 984, 535],
  [765, 1491, 216, 216],
]));
```

- [x] **Step 2: Assert literal two-level heading behavior and retained exclusions**

```ts
const yaniOutcome = { ...NORMAL_OUTCOME, resultId: 'yani' as const };
drawShareCard(context, options('zh-CN', yaniOutcome), {});
expect(compactDrawnText(calls)).toContain(compact('尼古喵喵'));
expect(compactDrawnText(calls)).toContain(compact('今天也在烟灰缸旁哲学'));
expect(compactDrawnText(calls)).not.toContain(compact('https://return.example/quiz'));
```

- [x] **Step 3: Sweep all 4 locales × 11 outcomes**

For each locale/outcome, assert that the rendered text contains the exact `ARTWORKS[resultId].characterKey`, `result.<id>.title`, `result.<id>.body`, and three disclosure values; every text bound must stay inside `x=75..981`, `y=1361..1818`; description lines must stay left of `x=735`, and no raw URL, short copy, dimension data, or comparison text may appear.

- [x] **Step 4: Exercise the real ResultPage download path**

Extend the asset-failure integration case to assert the real Canvas draw calls contain `Aru-neko`, `Still Buried in Empty Cans`, the body, and all disclosures while the page still exposes exactly one `Download result card` button.

- [x] **Step 5: Run the focused tests and verify RED**

Run: `npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx`

Expected: failures for the old full-bleed artwork coordinates, absent character/result titles, missing panel/QR borders, and outdated multilingual text grouping. Test infrastructure must remain healthy.

---

### Task 2: Implement the framed poster, dossier, titles, and QR ticket

**Files:**
- Modify: `src/share/card.ts`

**Interfaces:**
- Consumes: `ARTWORKS[outcome.resultId].characterKey`, `result.<id>.title`, `result.<id>.body`, and the existing QR matrix.
- Produces: unchanged public `drawShareCard`, `loadCardAssets`, `downloadCard`, `CARD_SIZES`, and `CardOpts` interfaces.

- [x] **Step 1: Define the fixed geometry and page-style palette**

```ts
type Rect = { x: number; y: number; w: number; h: number };
const ART_PANEL = { x: 60, y: 36, w: 984, h: 1250 } as const;
const ARTWORK = { x: 108, y: 69, w: 888, h: 1184 } as const;
const CONTENT_PANEL = { x: 36, y: 1322, w: 984, h: 535 } as const;
const CONTENT_INNER = { x: 75, y: 1361, w: 906, h: 457 } as const;
const DESCRIPTION = { x: 75, y: 1491, w: 660, h: 216 } as const;
const QR_TICKET = { x: 765, y: 1491, size: 216, innerX: 773, innerY: 1499, innerSize: 200 } as const;
const PANEL_BORDER = 9;
```

Use `#171A16` ink, `#E8DFC8` paper, `#B0A589` selected paper, and `#49372C` roasted-brown shadow so the Canvas matches `.page-card`, `.result-poster`, `.character-name`, and `.notice-ticket`.

- [x] **Step 2: Add one Canvas panel helper**

```ts
function drawPanel(ctx: Card2D, rect: Rect, fill: string, shadow: Rect, shadowColor: string): void {
  ctx.fillStyle = shadowColor;
  ctx.fillRect(shadow.x, shadow.y, shadow.w, shadow.h);
  ctx.fillStyle = fill;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = PANEL_BORDER;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
}
```

- [x] **Step 3: Draw the inset poster and two-level heading**

Draw the selected-paper poster panel with roasted-brown hard shadow at `39,60,984,1250`, then draw the artwork at exactly `108,69,888,1184`; on asset failure fill only that same inner rectangle. Draw the dossier panel with ink hard shadow at `60,1349,984,535`. In the dossier, draw a selected-paper character strip at `75,1361,906,48`, render the localized character name inside it, then fit the localized result title into `x=75`, `y=1417`, `w=906`, `h=64` using 56px down to 36px bold text.

- [x] **Step 4: Reflow the description and disclosures**

Fit the result body into `x=75`, `y=1491`, `w=660`, `h=216` using 26px down to 19px semibold text. Draw a 6px ink divider at `y=1723`, then fit all three disclosures into `x=75`, `y=1735`, `w=906`, ending at or before `y=1818`.

- [x] **Step 5: Integrate the QR as a page-style ticket without weakening scanning**

Draw an olive 8px offset shadow and `#6F452F` accent-brown ticket at `765,1491,216,216`, stroke it with 4px ink, then render the QR on the paper inset `773,1499,200,200`. This intentionally reuses the test-page action accent while `#49372C` remains the artwork-shadow/warn color. Keep error correction `M`, integer module rectangles, and four quiet modules; never tint the dark modules or draw decoration inside the QR paper inset.

- [x] **Step 6: Run the focused tests and verify GREEN**

Run: `npm test -- src/share/card.test.ts src/pages/ResultPage.test.tsx`

Expected: 54 focused tests pass with no warnings or errors.

---

### Task 3: Synchronize the active product contract

**Files:**
- Modify: `README.md`
- Modify: `AGENT.md`
- Modify: `planning/yanineko-test/INTEGRATED_PLAN.md`

**Interfaces:**
- Consumes: the final Canvas behavior from Task 2.
- Produces: documentation stating that the footer now includes character name and localized result title in addition to description, QR, and disclosures.

- [x] **Step 1: Update the result-image description consistently**

Replace “底部只保留本地化描述、回流二维码和三条声明” with “下方档案卡保留角色名、结果标题、本地化描述、回流二维码和三条声明，并与主视觉卡共同使用边框、内边距和阴影”. Keep the configurable URL and 1080×1920 requirements unchanged.

- [x] **Step 2: Check documentation diffs**

Run: `git diff --check -- README.md AGENT.md planning/yanineko-test/INTEGRATED_PLAN.md`

Expected: exit 0; repository line-ending notices are acceptable, whitespace errors are not.

---

### Task 4: Verify the real PNG and full repository

**Files:**
- Verify only; do not create committed artifacts.

**Interfaces:**
- Consumes: production build and local debug-result route.
- Produces: evidence for layout, QR readability, responsive UI, and repository health.

- [x] **Step 1: Run the full automated pipeline in fresh processes**

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git status --short --branch
```

- [ ] **Step 2: Generate and inspect a real result PNG**

Use `/:locale/result?debug=1&ending={resultId}` and the sole download button. Verify 1080×1920 output, inset artwork ratio, two localized titles, panel borders/padding/shadows, integrated QR ticket, complete disclosures, no raw URL/dimensions/comparison, and no clipping.

- [ ] **Step 3: Check multilingual and responsive cases**

Inspect at least English `noSmokingDay` (longest result title), English `rentPaid` (longest character name), English `yaku` (longest body), and one CJK result. Confirm the result page still has one download button and no horizontal overflow at 360×800, 768×1024, and 1280×720.

Verification note (2026-08-07): direct production-bundle Canvas renders were inspected for `zh-CN/aru`, `en/noSmokingDay`, `en/rentPaid`, and `ja-JP/yaku`. The in-app browser's first connection occurred before the preview server was listening; its generated error page then became non-navigable under browser URL policy, so the real-button download and three responsive viewport checks remain unchecked rather than being reported as completed.
