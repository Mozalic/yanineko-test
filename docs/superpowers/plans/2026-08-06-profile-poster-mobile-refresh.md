# 六维画像、破旧海报纸与移动端收紧实施计划

> Approved direction: `docs/superpowers/specs/2026-08-06-profile-poster-mobile-refresh-design.md`. Execute continuously without additional user questions.

## Global Constraints

- Work only in `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1` on `feat/yanineko-quiz-phase1`.
- Preserve scoring, hidden-ending priority, question content, four locales, draft/result storage, sharing, invitation comparison, keyboard semantics, 44px targets, and reduced-motion behavior.
- Write behavior/contract tests first and observe them fail before production changes.
- Real results continue to render `outcome.normalized`; debug preview data must not mutate scoring or persisted outcomes.
- Smoke/ash/decorative objects remain generated raster assets. The new radar chart may use SVG because it is a data visualization, not cigarette decoration.
- Never publish reference originals. Generated images contain no readable text, logo, watermark, brand, tobacco use, alcohol use, sexualized minor, or anatomically disconnected limbs.
- Runtime UI asset inventory ends at exactly six files: two scene decorations, one wall, one shared paper, and two share frames. `decor-quiz-anime-v2.png` is retired and rejected by dist audit.

## Task 1: Correct debug profile values and add the six-axis radar

**Files:**
- Modify: `app/src/debug/resultPreview.test.ts`
- Modify: `app/src/debug/resultPreview.ts`
- Add: `app/src/components/ProfileRadar.test.tsx`
- Add: `app/src/components/ProfileRadar.tsx`
- Modify: `app/src/pages/ResultPage.test.tsx`
- Modify: `app/src/pages/ResultPage.tsx`
- Modify: `app/src/index.css`

**RED tests:**

1. Replace the zero-profile assertion with exact canonical profiles for all regular debug endings and representative nonzero profiles for all hidden debug endings.
2. Verify all synthetic profiles are defensive copies, preserve `-2..2`, and produce match-consistent `first`/`second` metadata.
3. Add a result-page regression proving `/en/result?debug=1&ending=imoko` exposes `D=-2,F=1,E=1,C=1,B=2,O=1`, not zeros.
4. Add component tests for six axes in `D/F/E/C/B/O` order, deterministic `-2..2` point mapping, exact numeric data attributes, responsive `viewBox`, and an accessible chart label.

**Implementation:**

- For regular debug IDs, copy `RESULT_PROFILES[id]` into `normalized`.
- For `noSmokingDay` and `rentPaid`, derive the preview profile from the valid priority path `[0,0,0,0,0,0,0,0,0,0,1,0]`; for `repeater`, derive it from the valid all-A path. Reuse `accumulate`, `normalize`, and `match`; do not duplicate scoring arithmetic.
- Add a dependency-free `ProfileRadar` SVG using fixed geometry and clamped `-2..2` values. Keep the existing six-item list and meters directly below it.
- Add compact paper/ink styling and mobile-safe sizing without hiding the exact numeric list.

**Focused verification:** `npm test -- src/debug/resultPreview.test.ts src/components/ProfileRadar.test.tsx src/pages/ResultPage.test.tsx`

## Task 2: Retire quiz decor and keep the selected stamp inline on mobile

**Files:**
- Modify: `app/src/pages/QuizPage.test.tsx`
- Modify: `app/src/theme/themes.test.ts`
- Modify: `app/src/uiAssets.test.ts`
- Modify: `app/src/release-assets.test.ts`
- Modify: `app/scripts/audit-dist.test.mjs`
- Modify: `app/src/pages/QuizPage.tsx`
- Modify: `app/src/uiAssets.ts`
- Modify: `app/src/index.css`
- Modify: `app/scripts/audit-dist.mjs`
- Delete: `app/public/generated/ui/decor-quiz-anime-v2.png`
- Modify: `app/README.md`
- Modify: `docs/generated-assets/ashtray-ui-assets.md`

**RED tests:**

1. Assert the quiz page contains no scene decoration while its progress region, progressbar, fieldset and radios remain.
2. Assert `UI_ASSETS` has exactly wall + home/result decor + two share frames.
3. Assert the current UI release directory has exactly six files and `decor-quiz-anime-v2.png` is a retired/rejected dist path.
4. Add a CSS contract proving `.selection-stamp` is nowrap and the 32rem media block does not force it into `grid-column: 2`.

**Implementation:**

- Remove the quiz decoration import/render, registry key, obsolete `.quiz-decor` rule, file, current-release references, and required dist entry.
- Add the exact V2 quiz decoration path to retired/rejected paths.
- Delete the mobile two-column option/stamp override so the base three-column grid remains active; keep `minmax(0, 1fr)` for option copy and `auto`/nowrap for the stamp.
- Update only current runtime/release documentation; retain historical plan/spec records.

**Focused verification:** `npm test -- src/pages/QuizPage.test.tsx src/theme/themes.test.ts src/uiAssets.test.ts src/release-assets.test.ts scripts/audit-dist.test.mjs`

## Task 3: Generate and integrate the poster paper and repaired repeater artwork

**Files:**
- Replace: `app/public/generated/ui/paper-crumple.webp`
- Replace: `app/public/generated/artwork/repeater.webp`
- Modify: `docs/generated-assets/ashtray-ui-assets.md`
- Modify: `reference/SOURCES.md`
- Modify: `reference/ASSET_MANIFEST.md`

**Asset contracts before generation:**

1. Extend release tests if necessary so both exact dimensions, opaque encoding and minimum file size are enforced.
2. Generate each item in a separate built-in ImageGen call and inspect at original detail.
3. Normalize with the existing image tooling to opaque RGB WebP, LANCZOS, quality 92/method 6.

**Poster prompt contract:** distressed blank apartment notice/poster paper, 2:3 portrait; aged warm paper synchronized with the dirty olive plaster wall and dark brown battens; subtle water shadows, soot, fibers, creases, torn/scuffed edge language and coarse risograph grain; quiet light center for long copy; no frame furniture, objects, characters, text, lines, logo, watermark or brands.

**Repeater prompt contract:** preserve the existing gritty anime/risograph group concept; exactly eight distinct residents around one four-choice blank sheet; exactly eight anatomically connected arms/hands with five plausible fingers where visible; every index fingertip clearly inside the same oversized top-left option; no floating/extra/fused/cropped hands, no readable text/logo/watermark/brand/tobacco/alcohol, and Imoko nonsexualized.

**Focused verification:** original-detail visual inspection plus `npm test -- src/release-assets.test.ts src/artwork.test.ts`.

## Task 4: Integrated verification and browser acceptance

1. Run `npm test`, `npm run lint`, `npm run build`, and `npm run audit:dist` on freshly built output.
2. Start/reuse the local production preview and inspect result pages at 360, 768 and 1280px, including a real result plus `?debug=1&ending=imoko` and `?debug=1&ending=repeater`.
3. Inspect the quiz at 360px before/after selecting an option: short intrinsic progress ticket, no removed-image placeholder, no horizontal scroll, and inline “已勾选” whenever the row has room.
4. Confirm poster copy contrast and radar/list agreement in all four locales, with reduced-motion and keyboard semantics intact.
5. Run a final whole-branch review and resolve any load-bearing findings before completion.
