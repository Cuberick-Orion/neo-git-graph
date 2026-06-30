# Repository Instructions

## Ownership and workflow

- This is our MIT-licensed fork of `(neo) Git Graph`; preserve upstream attribution.
- `origin` is writable. `upstream` is authoritative and read-only: never push to, remove, or rename it.
- Start work with `git status --short --branch` and refresh both remotes.
- Develop from an up-to-date `main` on a feature or maintenance branch. Merge through a pull request; never force-push `main`.
- Keep changes focused and preserve unrelated local work.
- Use a worktree only with explicit permission. Check existing worktrees first and copy `.vscode/` into a new worktree when present.

## Required development records

- Update `IMPLEMENTATION_DETAILS.md` for every implementation iteration before handoff. Record the objective, files and behavior changed, validation, decisions, and known limitations.
- Keep `PLAN.md` forward-looking: it contains only prioritized pending work and acceptance criteria.
- When a plan item is completed, remove it from `PLAN.md` and record the outcome in `IMPLEMENTATION_DETAILS.md`.
- Documentation-only and refactoring iterations still require an implementation-log entry.

## Toolchain and validation

- Use Node.js 22, pnpm 10.33.0, and VS Code 1.98 or newer.
- Use pnpm, not npm or Yarn. Commit `pnpm-lock.yaml` only for intentional dependency changes.
- PR-ready validation requires the complete CI-equivalent suite:

```sh
pnpm run format
pnpm run lint
pnpm run typecheck
pnpm run l10n:check
pnpm run test
pnpm run test:ext
```

- Also run `pnpm run package` when build, packaging, or extension entry-point code changes.
- Whenever a change affects the frontend, visually inspect it in a VS Code Insiders session using [$computer-use:computer-use](/Users/zheyuan/.codex/plugins/cache/openai-bundled/computer-use/1.0.857/skills/computer-use/SKILL.md) before handoff, and record the inspected flow in `IMPLEMENTATION_DETAILS.md`.
- Do not claim PR readiness after running only focused tests.

## Upstream and releases

- Inspect upstream commits and diffs before syncing. Use a maintenance branch and deliberate conflict resolution if histories diverge.
- Preserve upstream tags; do not recreate or move them.
- Do not create release tags, publish, change marketplace configuration, or bump versions/changelog entries without explicit approval.
