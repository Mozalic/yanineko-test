# Task 16 Claude Code review — deterministic balance gate and versioned calibration

## Review state

- Status: `APPROVED`
- Requested reviewer: [@Claude Code](codeg://agent/claude_code)
- Original brief: `.superpowers/sdd/2026-08-04-yanineko-quiz-phase1/task-16-brief.md`
- Repair brief: `.superpowers/sdd/2026-08-04-yanineko-quiz-phase1/task-16-repair-brief.md`
- Implementer report: `.superpowers/sdd/2026-08-04-yanineko-quiz-phase1/task-16-report.md`
- Baseline: `ecc2a2b`
- Repair commit: `d65d59c fix: recalibrate versioned result profiles for balance`
- Balance commit: `55c73d8 feat: seeded distribution simulation as balance gate`
- Head: `55c73d8`
- Review range: `ecc2a2b..55c73d8`
- Diff package: `.superpowers/sdd/2026-08-04-yanineko-quiz-phase1/review-ecc2a2b..55c73d8.diff`
- Gate: Task 17 must not start until this review is recorded and handled.

## Binding requirements

- Provide canonical deterministic `mulberry32`, validated real-`scoreQuiz` simulation, a fixed ordinary Asia/Shanghai timestamp, and exact proportions.
- Run 20,000 samples by default, 500,000 in CI, and only run the streaming `4^12` enumeration behind the explicit release switch.
- Enforce reachability, 2% minimum, 25% maximum, finite/ranged proportions, and a total of one across regular and hidden outcomes without weakening thresholds.
- Apply only the authorized versioned profile calibration, preserve sign/order semantics and compatibility anchors, and bump new outcomes to quiz version 1.0.1 while accepting legacy stored outcomes.
- Enumerate every base-4 answer path exactly once, provide a meaningful small seam, and emit a deterministic report capturable by the PowerShell `Tee-Object` command.
- Preserve questions, linear theoretical-range normalization, matching/tie logic, hidden priority, compatibility math, UI, storage schema, and unrelated behavior.

## Implementer evidence

- First RED: the original 20,000 distribution violated the binding gate (`kansai` 68.880%, `imoko` 0%, four profiles below 2%).
- Root-cause analysis: exact path/state analysis showed central `{-1,0}` concentration; weight-only and small question-score repairs were quantitatively rejected.
- Second RED: 12 focused failures locked the authorized profiles, distance/path changes, hidden regular shadow, invite behavior, and quiz version before production edits.
- 20,000 smoke: all gates passed; regular range 5.695%–23.540%.
- 500,000 CI-equivalent: all gates passed; regular range 5.5754%–23.3176%.
- Exhaustive release: all 16,777,216 paths passed; exact regular range 5.589688%–23.396921%; report body was captured with `--disableConsoleIntercept` and `Tee-Object`.
- Full verification: 169 tests passed with the explicit release test skipped by default; ESLint, production build (48 modules), and `git diff --check` passed.

## Requested Claude Code response

Review the briefs, approved plan, implementer report, packaged diff, and actual files. Judge PRNG/simulation correctness, tier selection, release-only enumeration, false-pass resistance, exact profile calibration/versioning, legacy storage compatibility, base-4 enumeration completeness, small-seam quality, PowerShell report capture/environment restoration, TDD truthfulness, scope, performance, and spec drift. Do not edit files or begin Task 17. Return Verdict/Spec compliance/Task quality plus Critical, Important, Minor, and Verification assessment.

## Claude Code review result

Verdict: APPROVE  
Spec compliance: PASS  
Task quality: APPROVED

### Critical

- None.

### Important

- None.

### Minor

- `app/src/core/balance.test.ts:87` — the 500k tier keys off any truthy `CI` (per brief wording), but `app/scripts/balance.md` never tells a local operator to check/unset a pre-existing `CI` variable before the “daily 20k smoke”, so a shell with `CI` exported (even `CI=false`, truthy in JS) silently runs the 500k tier under the 20k heading. Impact: confusing timing/labels only; assertions are identical at both tiers, so no gate weakening. A one-line note would fix it.
- `app/src/core/balance.ts:9` — the local `HIDDEN_IDS` literal duplicates the `HiddenId` union instead of deriving from a shared runtime constant. If a hidden ending is added, its zero row would be missing from pre-seeded counts. An observed new ID is still listed through the extra-ID fallback and totals still include it, so there is no silent undercount. Maintenance nit only.
- `app/scripts/balance.md:45` — under Windows PowerShell 5.1, `2>&1 | Tee-Object` wraps npm stderr progress lines as `ErrorRecord`s, adding noise to the report file. The report body and native exit code remain intact; PowerShell 7 is clean. Cosmetic only.

### Verification assessment

- **PRNG/simulation:** the reviewer confirmed canonical mulberry32 operations and literal seed-42 outputs, exact 12-way answer generation, integer count validation, real scoring, the fixed ordinary timestamp, and no `noSmokingDay` at that date.
- **Tier/gate:** 20k default, truthy-CI 500k, explicit release-only enumeration, finite/range/total assertions, and per-regular reachability/2%/25% checks are all binding. Missing IDs resolve to zero and fail, while release total and summed counts both must equal `4^12`, preventing early-exit false passes.
- **Calibration/versioning:** the authorized profile table matches cell-for-cell; nonzero signs and strict character ordering are preserved; compatibility anchors remain 25/92; only profiles and quiz version changed in production behavior. Legacy 1.0.0 stored results remain accepted.
- **Enumeration:** the 24-bit little-endian base-4 traversal is bijective over all paths; reused answers are fully overwritten for active positions. The fixed suffix keeps the 16-path seam below hidden thresholds, produces multiple regular results, and locks literal counts/report format.
- **Evidence consistency:** the reviewer independently re-added the 20k, 500k, and exhaustive counts and matched the exhaustive baseline digit-for-digit. Sample deviations were consistent with seeded sampling.
- **Scope:** the repair commit contains only affected profile/version and real-pipeline tests; the balance commit contains exactly the three Task 16 files. Questions, normalization, matcher, hidden logic, compatibility, stores/storage production code, and UI remain unchanged.
- **Limitation:** Claude Code's permission mode denied npm/node execution, so its verification was static and arithmetic; the execution evidence rests on the implementer report and clean commit state.

## Codex disposition

- Verdict accepted. No Critical, Important, or correctness fix is required before Task 17.
- The truthy-`CI` item can only cause a stronger/slower local run and does not weaken assertions; it is deferred as operator-documentation polish.
- The hidden-ID duplication is a future-extension maintenance note; current extra-ID handling and totals are safe, so no post-approval refactor is justified.
- PowerShell 5.1 noise is cosmetic because the deterministic report body and exit status are still captured; PowerShell 7 remains clean.
- Codex independently reran the post-review gate: 17/17 files, 169 passed with the explicit release test skipped by default, plus ESLint, production build (48 modules), and `git diff --check`; all passed.
