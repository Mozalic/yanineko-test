# Frontend Root Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `D:\Project\Codex\Yanineko` a conventional single-app React/Vite repository whose frontend runs directly from the Git root, while preserving local research/history in an ignored archive and tracking only application files, required repository metadata, planning/release records, and final release assets.

**Architecture:** Promote the existing `app/` tree without changing its internal source boundaries. Reclassify authoritative copyright/source/provenance documents as release planning, copy all other research/history/process material into `.archive/`, then remove those copies from the Git index. Validate the feature branch first, fast-forward `main`, transfer the ignored archive with hash comparison, validate the main worktree, complete all task and whole-branch reviews, and only then remove the old linked worktree.

**Tech Stack:** React 18.3.1, TypeScript 6.0.3, Vite 8.1.5, Vitest 4.1.10, ESLint 10.8.0, npm lockfile v3, Git worktrees, Windows PowerShell.

## Global Constraints

- Do not change product behavior, routes, scoring, localized copy, visual output, asset bytes, or release authorization.
- Keep `src/core/` pure and preserve all existing 12-question, 6-dimension, 8-regular-result, 3-hidden-result, four-locale contracts.
- Keep every file under `public/generated/` tracked; these 18 files are release inputs, not disposable build output.
- Never move third-party research inputs into `public/` or `dist/`.
- Track application source/config/tests, `package.json`, `package-lock.json`, required root metadata, `planning/`, and `public/generated/`.
- Ignore `.archive/`, `node_modules/`, `dist/`, coverage, tool caches, logs, secrets, `.worktrees/`, and `.superpowers/`.
- Preserve ignored research/history/process files locally before deleting any tracked source copy or removing the old worktree.
- Do not rewrite history, use `git reset --hard`, create a merge commit, or delete `feat/yanineko-quiz-phase1`.
- `main` may advance only with `git merge --ff-only feat/yanineko-quiz-phase1`.
- Worktree deletion is allowed only after exact-path validation plus archive file-count and SHA-256 equality.

---

### Task 1: Establish a clean baseline and safeguard local-only material

**Files:**
- Create locally, ignored: `.archive/research/`
- Create locally, ignored: `.archive/history/`
- Create locally, ignored: `.archive/process/`
- Do not modify tracked files

**Interfaces:**
- Consumes: clean `feat/yanineko-quiz-phase1` worktree at `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1`
- Produces: verified baseline plus a complete local archive copy that later tasks may safely rely on

- [ ] **Step 1: Verify the exact worktree and clean status**

Run from the feature worktree:

```powershell
$repoPath = (Resolve-Path '.').Path
if ($repoPath -ne 'D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1') { throw "Unexpected worktree: $repoPath" }
git branch --show-current
git status --short --branch
git worktree list --porcelain
```

Expected: current branch is `feat/yanineko-quiz-phase1`; status contains no staged, modified, deleted, or untracked paths.

- [ ] **Step 2: Run the pre-migration automated baseline**

```powershell
Set-Location app
npm test
npm run lint
npm run build
npm run audit:dist
Set-Location ..
git diff --check
```

Expected: all commands exit 0; the only allowed skipped test is the explicit `BALANCE_RELEASE=1` full enumeration gate.

- [ ] **Step 3: Create the ignored archive and copy every preservation source**

Create these exact mappings without moving or deleting the source:

```text
reference/bird-endings/             -> .archive/research/reference/bird-endings/
reference/yanineko/                 -> .archive/research/reference/yanineko/
reference/README.md                 -> .archive/research/reference/README.md
docs/reviews/                       -> .archive/history/docs/reviews/
docs/superpowers/                   -> .archive/history/docs/superpowers/
HANDOVER.md                         -> .archive/history/root/HANDOVER.md
CLAUDE.MD                           -> .archive/history/root/CLAUDE.MD
app/README.md                       -> .archive/history/root/app-README.md
.superpowers/                       -> .archive/process/superpowers/
```

Use `New-Item -ItemType Directory -Force` for destination parents and `Copy-Item -LiteralPath ... -Recurse -Force` for directories. Do not copy `app/node_modules/` or `app/dist/`; both are reproducible.

- [ ] **Step 4: Prove the archive copies are byte-identical**

For every mapping, enumerate files relative to its source root, compare the sorted relative-path sets, then compare `Get-FileHash -Algorithm SHA256` for each corresponding file. Any missing path, extra path, unreadable file, or hash mismatch stops execution.

Expected: all nine mappings have equal relative-path sets and SHA-256 values. Until Task 2 adds the `.archive/` rule, plain status will show the archive as untracked; require `git status --short --untracked-files=no` to remain clean and do not stage `.archive/`.

---

### Task 2: Promote the Vite application to the repository root

**Files:**
- Move: `app/src/` → `src/`
- Move: `app/public/` → `public/`
- Move: `app/scripts/` → `scripts/`
- Move: `app/index.html` → `index.html`
- Move: `app/package.json` → `package.json`
- Move: `app/package-lock.json` → `package-lock.json`
- Move: `app/eslint.config.js` → `eslint.config.js`
- Move: `app/vite.config.ts` → `vite.config.ts`
- Move: `app/vitest.config.ts` → `vitest.config.ts`
- Move: `app/tsconfig.json` → `tsconfig.json`
- Move: `app/tsconfig.app.json` → `tsconfig.app.json`
- Move: `app/tsconfig.node.json` → `tsconfig.node.json`
- Modify: `.gitignore`
- Delete after preservation: `app/.gitignore`
- Keep for Task 3: `app/README.md`

**Interfaces:**
- Consumes: byte-verified `.archive/` and the existing application files
- Produces: a root-runnable frontend with unchanged module-relative imports and unchanged asset bytes

- [ ] **Step 1: Assert root destinations do not collide**

Check that `src`, `public`, `scripts`, `package.json`, `package-lock.json`, `index.html`, all six root tool configs, and `node_modules` do not already exist in the feature worktree root. A collision stops execution; do not overwrite.

- [ ] **Step 2: Move tracked application content with Git-aware moves**

Use `git mv` for every tracked mapping in the Files list. Move the ignored `app/node_modules/` to root `node_modules/` only as a local optimization if the root destination is absent. Do not move `app/dist/`; rebuild it at root.

- [ ] **Step 3: Replace the root `.gitignore` with the merged policy**

Use this exact content:

```gitignore
# Dependencies and build output
/node_modules/
/dist/
/dist-ssr/
/coverage/
/.vite/
/.vitest/
*.tsbuildinfo

# Local environment and logs
.env
.env.*
!.env.example
*.local
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Local archives, worktrees, and process material
/.archive/
/.worktrees/
/.superpowers/

# Editors and operating systems
.vscode/*
!.vscode/extensions.json
.idea/
.DS_Store
Thumbs.db
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
```

Delete `app/.gitignore` only after this root policy is present.

- [ ] **Step 4: Install from the root lockfile and run the focused structural gate**

```powershell
npm ci
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
```

Expected: all commands exit 0; `dist/` and `node_modules/` are ignored; asset tests still validate the same 18 release files.

After the root install and build pass, require root `node_modules/` and `dist/` to exist, resolve the old paths exactly beneath `$repoPath\app`, and remove any remaining `app/node_modules/` and `app/dist/`. These are the only reproducible local directories authorized for deletion in this task.

- [ ] **Step 5: Review and commit only the application promotion**

```powershell
git status --short
git diff --stat
git diff --summary
git add .gitignore src public scripts index.html package.json package-lock.json eslint.config.js vite.config.ts vitest.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json app/.gitignore
git commit -m "chore: promote frontend to repository root"
```

Expected: Git detects moves where possible; no product source content or release asset hash changes.

---

### Task 3: Reclassify planning/release records and archive non-release documents

**Files:**
- Create: `planning/yanineko-test/archive/`
- Move: `planning/yanineko-test/ALTERNATIVE_PLAN.md` → `planning/yanineko-test/archive/ALTERNATIVE_PLAN.md`
- Move: `planning/yanineko-test/YANINEKO_TEST_PLAN.md` → `planning/yanineko-test/archive/YANINEKO_TEST_PLAN.md`
- Create: `planning/release/`
- Move: `reference/COPYRIGHT.md` → `planning/release/COPYRIGHT.md`
- Move: `reference/SOURCES.md` → `planning/release/SOURCES.md`
- Move: `reference/ASSET_MANIFEST.md` → `planning/release/ASSET_MANIFEST.md`
- Move: `docs/generated-assets/` → `planning/release/generated-assets/`
- Modify: `README.md`
- Modify: `AGENT.md`
- Keep unchanged: `AGENTS.md`
- Delete after verified archive copy: `app/README.md`, `HANDOVER.md`, `CLAUDE.MD`, `docs/reviews/`, `docs/superpowers/`, remaining tracked `reference/`, tracked `.superpowers/.../task-4-report.md`

**Interfaces:**
- Consumes: root-runnable application and the verified local archive from Task 1
- Produces: the final tracked-file boundary and one authoritative set of active instructions

- [ ] **Step 1: Move tracked planning and release records**

Use `git mv` for the seven exact tracked mappings above. Keep `INTEGRATED_PLAN.md`, `planning/yanineko-test/README.md`, the approved restructure design, and this implementation plan in their current active directory.

- [ ] **Step 2: Rewrite the root README as the only user-facing engineering guide**

Merge the current root and `app/README.md`. The resulting README must contain, in this order:

1. Project title, local-only/noncommercial status, and one-paragraph capability summary.
2. Root-level quick start: `npm ci`, `npm run dev`.
3. Root-level production verification: `npm test`, `npm run lint`, `npm run build`, `npm run audit:dist`.
4. Debug URLs and the explicit `BALANCE_RELEASE=1` skip explanation.
5. Repository map for `src/`, `public/generated/`, `scripts/`, `planning/`, and local ignored `.archive/`.
6. Release/IP boundary pointing to `planning/release/COPYRIGHT.md`, `SOURCES.md`, `ASSET_MANIFEST.md`, and generated asset records.
7. Warning that `.archive/` is local-only and is deleted by `git clean -X`.

Remove every `cd app`, `app/...`, `../README.md`, `../HANDOVER.md`, and `../AGENT.md` instruction.

- [ ] **Step 3: Update `AGENT.md` as the sole detailed collaboration contract**

Preserve all current product, content safety, asset, testing, and release rules. Apply these structural changes exactly:

- application root becomes the repository root;
- `app/src/...`, `app/public/...`, `app/scripts/...`, and `app/dist/...` become `src/...`, `public/...`, `scripts/...`, and `dist/...`;
- all npm commands run from the repository root;
- current business baseline remains `planning/yanineko-test/INTEGRATED_PLAN.md`;
- copyright/source/provenance paths become `planning/release/...`;
- local research/history/process material is documented as ignored `.archive/...` and never a release input;
- remove reliance on `HANDOVER.md`, `CLAUDE.MD`, and `app/README.md`.

- [ ] **Step 4: Update active release-planning paths**

In `planning/release/COPYRIGHT.md`, `SOURCES.md`, `ASSET_MANIFEST.md`, and `planning/release/generated-assets/ashtray-ui-assets.md`, replace active output/source references:

```text
app/public/       -> public/
app/src/          -> src/
app/dist/         -> dist/
app/scripts/      -> scripts/
../docs/generated-assets/ -> generated-assets/ when resolving inside planning/release
```

Do not rewrite external URLs, historical commit IDs, prompts, dimensions, byte counts, or SHA-256 values.

- [ ] **Step 5: Update the ignored research helper path**

In `.archive/research/reference/yanineko/assets/make-identity-boards.cjs`, replace only `../../../app/node_modules/sharp` with `../../../../../node_modules/sharp`. Resolve both the script directory and target module path with PowerShell first and require the calculated relative path to match `../../../../../node_modules/sharp` before saving.

- [ ] **Step 6: Remove verified non-release tracked copies**

Copy any new files created under `.superpowers/` since Task 1 into the existing `.archive/process/superpowers/` tree without deleting archived files, then re-run the complete relative-path and SHA-256 comparison. Only after equality succeeds, remove these exact tracked paths from the index and worktree:

```text
docs/reviews/
docs/superpowers/
reference/bird-endings/
reference/yanineko/
reference/README.md
.superpowers/sdd/2026-08-05-ashtray-ui-redesign/task-4-report.md
HANDOVER.md
CLAUDE.MD
app/README.md
```

After their tracked files are removed, resolve `reference/bird-endings/` and `reference/yanineko/` exactly beneath the feature worktree. Remove the remaining local source directories, including untracked research assets, only after the corresponding `.archive/research/reference/...` trees pass the complete relative-path and SHA-256 comparison.

Do not remove `.archive/`, `planning/release/`, `public/generated/`, or any other `.superpowers/` source copy before its archive comparison succeeds.

- [ ] **Step 7: Run tracked-boundary and stale-path checks**

```powershell
git ls-files
git status --short
rg -n 'app/|cd app|\\app(?:\\|$)|\.\./(?:README|HANDOVER|AGENT|planning|reference|docs)' README.md AGENT.md AGENTS.md planning/release planning/yanineko-test/README.md planning/yanineko-test/INTEGRATED_PLAN.md src scripts
git check-ignore -v .archive node_modules dist
git diff --check
```

Expected: no tracked path starts with `app/`, `docs/`, `reference/`, or `.superpowers/`; stale-path scan has no active-path hits; planning, final assets, code/config/tests, and required root metadata remain tracked.

- [ ] **Step 8: Run all automated gates and commit the documentation/archive boundary**

```powershell
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git add -A
git status --short
git commit -m "docs: archive non-release project materials"
```

Expected: all gates exit 0 and the commit contains no product behavior or release asset byte changes.

---

### Task 4: Validate, fast-forward main, transfer the archive, and prepare worktree retirement

**Files:**
- Populate locally, ignored: `D:\Project\Codex\Yanineko\.archive\`
- Populate locally, ignored: `D:\Project\Codex\Yanineko\node_modules\`
- Generate locally, ignored: `D:\Project\Codex\Yanineko\dist\`
- No new tracked files

**Interfaces:**
- Consumes: fully verified `feat/yanineko-quiz-phase1` commits and its byte-verified `.archive/`
- Produces: `main` at the same commit, root-runnable project, verified local archive, and a linked feature worktree retained temporarily for task/final review artifacts

- [ ] **Step 1: Perform the final feature-worktree verification**

```powershell
git status --short --branch
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git log --oneline --decorate -5
```

Expected: clean feature worktree and all gates pass.

- [ ] **Step 2: Verify main is clean and can fast-forward**

From `D:\Project\Codex\Yanineko`:

```powershell
git branch --show-current
git status --short --branch
git merge-base --is-ancestor main feat/yanineko-quiz-phase1
```

Expected: branch is `main`, status is clean, and the ancestry command exits 0. Any failure stops integration.

- [ ] **Step 3: Fast-forward main without creating a merge commit**

```powershell
git merge --ff-only feat/yanineko-quiz-phase1
git status --short --branch
```

Expected: `main` points to the feature branch tip and the new root `package.json` exists.

- [ ] **Step 4: Copy and verify the ignored archive in the main worktree**

The original main worktree contains seven ignored third-party research files under `reference/bird-endings/assets/` and `reference/yanineko/assets/` that are not present in the feature worktree. After the fast-forward, copy any remaining `D:\Project\Codex\Yanineko\reference\` tree to:

```text
D:\Project\Codex\Yanineko\.archive\research\main-worktree-reference\
```

Compare its complete relative-path set and SHA-256 values, then remove only the exact source directory `D:\Project\Codex\Yanineko\reference\`. Expected baseline: 7 files; if the actual count differs, preserve and verify the actual complete set rather than deleting unknown files.

Then copy the contents of the feature archive from:

```text
D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1\.archive\
```

to:

```text
D:\Project\Codex\Yanineko\.archive\
```

Before this copy, synchronize every current file under the feature worktree's `.superpowers/` into `.archive/process/superpowers/`, then require complete relative-path and SHA-256 equality for that mapping. The destination must not contain conflicting relative paths except the intentionally separate `research/main-worktree-reference/` subtree. After copying, compare the complete sorted relative-path set and SHA-256 for every feature-archive file. Expected: exact equality.

- [ ] **Step 5: Install and verify from the final main root**

```powershell
npm ci
npm test
npm run lint
npm run build
npm run audit:dist
git diff --check
git status --short --branch
```

Expected: all commands exit 0; `main` remains clean because local dependencies, build output, and archive are ignored.

- [ ] **Step 6: Verify retirement preconditions without removing the review workspace**

Resolve `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1` and require exact string equality. Re-run the archive equality check, then:

```powershell
git worktree list --porcelain
```

Expected: both the main worktree and exact feature worktree remain registered. Do not remove the feature worktree here because its SDD ledger, task report, and review package are still needed for Task 4 review and final whole-branch review.

- [ ] **Step 7: Run final structural acceptance checks**

```powershell
Test-Path package.json
Test-Path app
Test-Path reference
Test-Path docs
git branch --show-current
git status --short --branch
git ls-files
git check-ignore -v .archive node_modules dist
git log --oneline --decorate -5
```

Expected: `package.json` is `True`; `app`, `reference`, and `docs` are `False`; branch is `main`; status is clean; ignored paths are recognized; tracked files match the approved boundary. The linked feature worktree remains until post-review cleanup.

---

## Post-Review Cleanup (controller only)

Run only after all four task reviews and the final whole-branch review are clean:

1. Copy every current file under `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1\.superpowers\` into `D:\Project\Codex\Yanineko\.archive\process\superpowers\` without deleting existing archive files.
2. Compare the complete sorted relative-path set and SHA-256 for every source `.superpowers/` file against the archive copy; stop on any mismatch.
3. Resolve `D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1` and require exact equality with the registered linked-worktree path.
4. From the main worktree, run:

   ```powershell
   git worktree remove --force D:\Project\Codex\Yanineko\.worktrees\yanineko-quiz-phase1
   git worktree prune
   git worktree list --porcelain
   ```

5. Require only `D:\Project\Codex\Yanineko` to remain registered, require `feat/yanineko-quiz-phase1` still to exist, and require `main` status to remain clean.

---

## Plan Self-Review

- **Spec coverage:** root promotion, tracked/ignored boundary, planning/release reclassification, preservation of both worktrees' local-only research, active path updates, baseline/full validation, `main --ff-only`, archive hash verification, review-artifact resynchronization, and safe post-review old-worktree removal each map to an explicit task or controller-only cleanup gate.
- **Placeholder scan:** no deferred implementation, unspecified error handling, or unnamed test step remains.
- **Interface consistency:** Task 1 produces the archive consumed and revalidated by Tasks 3–4; Task 2 produces the root application consumed by Tasks 3–4; Task 3 produces the verified feature tip consumed by Task 4.
