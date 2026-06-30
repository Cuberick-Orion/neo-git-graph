# Development Plan

This file contains only pending work. Keep items prioritized and include a clear completion condition. When an item is completed, remove it and record the result in `IMPLEMENTATION_DETAILS.md`.

## Validation follow-up

- [ ] Repeat the installed Author filter visual pass with `computer-use:computer-use` after the local capture helper recovers.
  - Complete when default, partial, none-selected, restored, ref-hidden, uncommitted, and narrow-window states are inspected through Computer Use and the result is added to `IMPLEMENTATION_DETAILS.md`.

## Now — Development foundation

- [ ] Make Git requests explicitly repository-scoped instead of depending on mutable `currentRepo` state.
  - Complete when every action and query operates on the repository carried by its request and multi-repository behavior has integration coverage.
- [ ] Split the large webview controller into focused state, rendering, dialog/menu, and command modules without changing behavior.
  - Complete when `src/webview/main.ts` is reduced to orchestration and rendering tests cover the extracted boundaries.
- [ ] Add regression coverage for the message bridge, graph geometry, repository refresh, and diff-provider failures.
  - Complete when each boundary has success and failure-path tests in the appropriate test project.

## Next — Everyday Git workflows

- [ ] Add fetch, pull, and push with selectable remotes and visible upstream/ahead/behind state.
  - Complete when operations are remote-aware, report progress/errors, and refresh the graph deterministically.
- [ ] Add commit filtering by message, hash, branch, path, and date.
  - Complete when filters compose, persist in webview state, and work with incremental commit loading.
- [ ] Add branch/commit comparison with changed-file summaries and VS Code diff integration.
  - Complete when users can select two refs and inspect their aggregate and per-file differences.

## Later — Power-user and provider features

- [ ] Add guarded stash, rebase/squash, and worktree workflows with dirty-tree preflight checks.
- [ ] Add provider adapters for GitHub, GitLab, and Bitbucket links, pull requests, and CI status.
