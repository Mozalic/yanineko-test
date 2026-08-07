# Site Banner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a responsive site-wide top banner with an original generated cat-paw badge, a localized home link, and a GitHub repository link.

**Architecture:** Add a `SiteBanner` component at a localized nested-route layout boundary so it renders exactly once before every valid page `<main>` and never flashes on the root redirect. Register the new bitmap through `UI_ASSETS`, keep it decorative to assistive technology, and preserve the current route query when the localized title links home.

**Tech Stack:** React 18, React Router 7, TypeScript 6, Vitest, Testing Library, CSS, built-in ImageGen, sharp.

## Global Constraints

- Keep the application purely static and preserve all existing quiz, localization, accessibility, result, and debug behavior.
- The GitHub URL is exactly `https://github.com/Mozalic/yanineko-test`.
- The site title reuses the current locale's `app.title`; no new localized copy is required.
- The site link targets `/${locale}/` and retains the current search string.
- Both links retain at least a 44 px target and visible keyboard focus.
- The generated icon is original, contains no protected character, official logo, GitHub mark, text, brand, smoking, alcohol, medicine, or watermark, and is decorative with `alt=""`.
- All runtime media remains under `public/generated/` and is referenced only through `UI_ASSETS`.
- The banner is not sticky and must not create horizontal scrolling at 360 × 800, 768 × 1024, or 1280 × 720.
- The repository remains an internal-only, non-commercial, unofficial fan prototype and is not deployed publicly.

---

### Task 1: Lock the banner and asset contracts with failing tests

**Files:**
- Modify: `src/smoke.test.ts`
- Modify: `src/uiAssets.test.ts`
- Modify: `src/release-assets.test.ts`

**Interfaces:**
- Consumes: existing `App`, `UI_ASSETS`, Vitest, and Testing Library.
- Produces: behavioral contracts for the global banner plus a release contract for `UI_ASSETS.siteBadge` at `/generated/ui/site-badge-cat-paw-v1.png`.

- [x] **Step 1: Write the failing App integration test**

Add a test that navigates to `/en/quiz?inv=yani&ref=keep`, renders the real `App`, finds the unique `banner` landmark, and asserts:

```tsx
const banner = await screen.findByRole('banner');
const homeLink = within(banner).getByRole('link', { name: 'Still Trashy Today' });
expect(homeLink).toHaveAttribute('href', '/en/?inv=yani&ref=keep');
expect(homeLink.querySelector('img')).toHaveAttribute(
  'src',
  '/generated/ui/site-badge-cat-paw-v1.png',
);
expect(homeLink.querySelector('img')).toHaveAttribute('alt', '');

const githubLink = within(banner).getByRole('link', { name: /GitHub/i });
expect(githubLink).toHaveAttribute(
  'href',
  'https://github.com/Mozalic/yanineko-test',
);
expect(githubLink).toHaveAttribute('target', '_blank');
expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
```

- [x] **Step 2: Add the missing asset expectations**

Extend the literal `UI_ASSETS` expectation with:

```ts
siteBadge: '/generated/ui/site-badge-cat-paw-v1.png',
```

Include the same URL in the UI dimension map as `[192, 192]`, the transparent-asset checks, and the exact approved UI release-file list.

- [x] **Step 3: Run the focused tests and verify RED**

Run:

```powershell
npm test -- src/smoke.test.ts src/uiAssets.test.ts src/release-assets.test.ts
```

Expected: FAIL because the `banner` landmark and `UI_ASSETS.siteBadge` do not exist yet; this failure names the missing user-visible feature and release asset.

### Task 2: Generate and register the original site badge

**Files:**
- Create: `public/generated/ui/site-badge-cat-paw-v1.png`
- Modify: `src/uiAssets.ts`
- Modify: `src/release-assets.test.ts`
- Modify: `scripts/audit-dist.mjs`
- Modify: `planning/release/SOURCES.md`
- Modify: `planning/release/ASSET_MANIFEST.md`
- Modify: `planning/release/generated-assets/ashtray-ui-assets.md`

**Interfaces:**
- Consumes: built-in ImageGen output, `remove_chroma_key.py`, and sharp.
- Produces: `UI_ASSETS.siteBadge` as a 192 × 192 sRGB RGBA PNG with transparent corners and no visible chroma-key spill.

- [x] **Step 1: Generate a simple chroma-key source**

Use the built-in ImageGen tool once with this prompt:

```text
Use case: logo-brand
Asset type: tiny website header badge, transparent-ready square raster icon
Primary request: Create one original compact emblem of a simple cat paw pressing down the corner of a torn old-paper scrap. The shape must remain immediately recognizable at 32 to 48 pixels and must not resemble any existing brand or protected character.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local removal; one uniform color with no shadows, gradients, texture, floor plane, reflections, or lighting variation.
Style/medium: rough anime zine / risograph badge with bold uneven ink contours, flat spot colors, very limited internal detail, and a strong silhouette.
Composition/framing: centered 1:1 icon with generous even padding; the complete paw and paper corner stay inside the canvas.
Color palette: ash black #171a16, roasted brown #6f452f, old oatmeal paper #e8dfc8, and muted olive #74745e; do not use #00ff00 in the emblem.
Text: none.
Constraints: crisp opaque subject edges; original unbranded design; no cast shadow, contact shadow, halo, or reflection.
Avoid: letters, numbers, readable marks, logo, watermark, trademark, GitHub or Octocat imagery, protected characters, faces, cigarette, smoke, ashtray, alcohol, medicine, photorealism, gradients, fine lines, and extra objects.
```

- [x] **Step 2: Remove the key and normalize the release file**

Copy the selected generated PNG into a workspace-local staging path, run the installed `remove_chroma_key.py` helper with `--auto-key border --soft-matte --transparent-threshold 12 --opaque-threshold 220 --despill`, then use sharp to contain-fit it on a 192 × 192 transparent sRGB RGBA canvas without distortion. Inspect the output at original detail and at 32, 40, and 48 px.

- [x] **Step 3: Register the final asset and release boundary**

Add:

```ts
siteBadge: '/generated/ui/site-badge-cat-paw-v1.png',
```

to `UI_ASSETS`, add `generated/ui/site-badge-cat-paw-v1.png` to `requiredReleaseFiles`, and record the actual source/final dimensions, bytes, SHA-256, exact prompt, normalization, and visual checks in the release documents.

- [x] **Step 4: Run the asset tests**

Run:

```powershell
npm test -- src/uiAssets.test.ts src/release-assets.test.ts scripts/audit-dist.test.mjs
```

Expected: the asset mapping, dimensions, alpha, no-green-spill, exact file set, provenance, and audit tests PASS.

### Task 3: Implement the global banner and responsive visual treatment

**Files:**
- Create: `src/components/SiteBanner.tsx`
- Modify: `src/App.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `locale: Locale`, `UI_ASSETS.siteBadge`, `useLocation()`, `Link`, and `Outlet`.
- Produces: `SiteBanner({ locale }: { locale: Locale })` and a localized layout wrapper.

- [x] **Step 1: Create the banner component**

Implement a top-level `<header className="site-banner">` with an inner two-column layout. The left `Link` uses `to={\`/${locale}/${search}\`}`, contains `<img src={UI_ASSETS.siteBadge} alt="" />`, and displays `t(locale, 'app.title')`. The right `<a>` visibly reads `GitHub` plus an aria-hidden `↗`, points to the exact repository URL, and uses `target="_blank" rel="noopener noreferrer"`.

- [x] **Step 2: Mount it once at the localized route boundary**

Create a route layout that renders:

```tsx
<>
  <SiteBanner locale={useLocale()} />
  <Outlet />
</>
```

Nest the home index, `quiz`, and `result` routes under `/:locale`; keep `/` as the existing root redirect.

- [x] **Step 3: Add the responsive paper-banner styles**

Use the existing `--paper`, `--ink`, `--selected`, and `--warn` tokens, a 3 px bottom border, and a hard shadow. Align the inner width and horizontal padding with `.page-shell`; use `minmax(0, 1fr)` and ellipsis for the title; keep the GitHub link unshrunk; explicitly enforce 44 px targets and reuse the global focus-visible treatment. At `max-width: 32rem`, reduce padding and icon size without hiding the link text.

- [x] **Step 4: Run the focused behavior test and verify GREEN**

Run:

```powershell
npm test -- src/smoke.test.ts
```

Expected: PASS with the real App, localized title, icon, preserved query, and secure external GitHub link.

### Task 4: Document and verify the completed batch

**Files:**
- Modify: `README.md`
- Modify: `AGENT.md`

**Interfaces:**
- Consumes: completed runtime behavior and asset provenance.
- Produces: current project guidance that mentions the shared site banner and `UI_ASSETS.siteBadge`.

- [x] **Step 1: Update the human and agent documentation**

Add the site-wide banner to the current feature summary and update the `UI_ASSETS` description to include the generated site badge. Keep the internal-only/non-public-release status unchanged.

- [x] **Step 2: Run the repository verification commands in fresh processes**

Run, in order:

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git status --short --branch
```

Expected: all commands PASS; the intentional release-only `4^12` skip remains the only skipped balance test.

Observed 2026-08-08: 28 test files passed with 295 tests passed and the single intentional release-only skip; lint, build, the 20-file release audit, and `git diff --check` all exited 0.

- [x] **Step 3: Perform browser visual QA**

Start the production preview and inspect home, quiz, and result routes at 360 × 800, 768 × 1024, and 1280 × 720. Check that the banner has one clear row, no horizontal overflow, legible long English/Japanese titles, visible focus, no content overlap, no console errors, and a crisp badge without green fringe.

Observed 2026-08-08: English home, Japanese quiz, and Chinese debug-result routes passed at the three required viewports with one banner/one main, 44 px link targets, no horizontal overflow, visible keyboard focus, and no browser warnings or errors.

- [x] **Step 4: Review the working tree**

Confirm every changed file belongs to this request, no generated staging file entered Git, and all existing user changes remain untouched.
