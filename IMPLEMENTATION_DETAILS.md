# Implementation Details

This file is the durable record of completed development iterations. Add the newest iteration directly below this introduction. Each entry must describe what changed and how it was verified; pending work belongs in `PLAN.md`.

## 2026-06-30 — Add persistent author visibility filtering

### Objective

Let users immediately show or hide loaded commits by author without changing the raw history used by Git actions.

### Changes

- Added a searchable Author checkbox dropdown beside the branch selector with alphabetized `Name <email>` labels, Select All, Clear All, and All/None/N-of-M summaries. The menu remains open while selections change.
- Added stable normalized author IDs, grouping by email with a normalized-name fallback and the newest loaded display name.
- Persisted `hiddenAuthorIds` per repository through the existing `saveRepoState` message and added a durable migration for legacy repository state.
- Kept raw commits unchanged and introduced a visible projection for the table and SVG graph. Hidden linear and merge spans reconnect to their nearest visible ancestors without duplicate parents.
- Kept Uncommitted Changes visible through a hidden HEAD, hid excluded commits and their refs completely, and retained the localized empty-filter message when no committed rows remain.
- Added English, Simplified Chinese, and Traditional Chinese strings.
- Added focused identity/topology tests and integrated webview coverage for immediate updates, menu behavior, search, bulk actions, newly loaded authors, per-repository persistence, and the uncommitted-plus-empty state.
- Corrected two issues found during installed-UI inspection: the wide menu is now clamped inside narrow webviews, and Uncommitted Changes no longer suppresses the no-matching-commits message.

### Validation

- `pnpm run format`, `pnpm run lint`, `pnpm run typecheck`, and `pnpm run l10n:check` pass; both Chinese localization bundles contain all 141 webview keys.
- `pnpm run test` passes: 19 backend files / 77 tests and 4 webview files / 35 tests.
- `pnpm run test:ext` passes in the complete VS Code extension host: 50 tests.
- `pnpm run package` passes. The final `neo-git-graph-0.4.0.vsix` was built, installed into VS Code Insiders, and verified as `asispts.neo-git-graph@0.4.0`.
- An installed Insiders fallback inspection through the Electron/CDP workflow confirmed default selection; immediate partial filtering with the menu open; hidden HEAD/ref removal; Uncommitted Changes preservation; restart persistence; search; Clear All and Select All; the localized empty state; and graph/table updates. At a 452 px webview width, all controls had zero overlaps and the 360 px menu remained fully in bounds.
- The mandated Computer Use capture was attempted repeatedly against the normal and isolated Insiders sessions. `get_app_state` timed out even after restarting its helper and also timed out against Safari, while app enumeration continued to work. The successful fallback inspection is recorded above, and the Computer Use rerun remains explicitly pending in `PLAN.md`.

### Decisions and limitations

- The author list comes from currently loaded commits and expands with Load More. Previously excluded IDs stay excluded; newly discovered IDs are selected by default.
- Filtering is client-side and presentation-only. Commit details and Git commands continue to use raw hashes and raw parent arrays.
- A shared normalized email represents one author. Missing emails fall back to normalized names.
- There is no Apply step; each toggle takes effect and persists immediately.
- Required Computer Use evidence is not claimed complete because the local capture service did not return app state.

## 2026-06-30 — Require frontend visual inspection

### Objective

Make visual verification in VS Code Insiders mandatory for every frontend-affecting change.

### Changes

- Added a persistent `AGENTS.md` rule requiring frontend changes to be visually inspected in a VS Code Insiders session with the `computer-use:computer-use` skill.
- Required the inspected flow to be recorded in this implementation log before handoff.

### Validation

- Confirmed that the instruction names VS Code Insiders and links to the exact requested skill.
- `pnpm run format` passes for the repository.

### Decisions and limitations

- Visual inspection complements rather than replaces automated tests.
- The requirement applies only when an iteration changes frontend appearance or behavior.

## 2026-06-30 — Establish the development record workflow

### Objective

Create concise persistent repository instructions and separate completed-work history from forward-looking planning.

### Changes

- Reorganized `AGENTS.md` into a short operating contract covering ownership, branching, required development records, validation, upstream synchronization, and releases.
- Added this implementation log and defined the information required for every future iteration.
- Added `PLAN.md` for prioritized pending work and acceptance criteria.

### Validation

- Reviewed the three documents together for consistent responsibilities and no duplicated completed/pending state.
- `pnpm run format` passes for the repository.
- This iteration changes documentation only; no runtime tests are required.

### Decisions and limitations

- Completed work is recorded here; `PLAN.md` is not a changelog.
- Product priorities in `PLAN.md` are candidates until the next implementation scope is selected.
