# Team integration copy

This is an independent clone. Its Git history, files and dependencies are separate from the working demo.

- Working demo (leave untouched): `C:\Users\Fujitsu\Desktop\pro3pcts\2026-12-10-Vibecoding-project`, http://127.0.0.1:3000
- Integration copy: `C:\Users\Fujitsu\Desktop\pro3pcts\prosp3ct-team-integration`, http://127.0.0.1:3001
- Current integration branch: `integration/team-contributions`
- Known-working baseline tag: `working-baseline-3a9211e`
- GitHub remote: https://github.com/Anna-akm-code/2026-12-10-Vibecoding-project.git

The ignored `.env` was copied locally, with only PORT changed to 3001. These are the same provider accounts, so API usage and account billing are shared. Never commit `.env`.

## Start this copy

```powershell
cd C:\Users\Fujitsu\Desktop\pro3pcts\prosp3ct-team-integration
npm start
```

## Bring in a teammate branch

Run in the integration directory only:

```powershell
git status
git fetch origin
git branch -r
# Replace TEAM_BRANCH with the actual branch name shown above:
git merge origin/TEAM_BRANCH
npm ci
npm run check
npm test
```

If a merge reports conflicts, resolve them in this copy. To cancel an in-progress merge, use `git merge --abort`. Commit any work you want to keep before starting another merge. Restart this copy after server changes. Keep PORT=3001 so the demo on port 3000 remains independent.

## Start another clean experiment

After committing or stashing work you want to preserve:

```powershell
git switch -c integration/another-attempt working-baseline-3a9211e
```

## Merge status — 2026-12-10

All branches available from origin at fetch time are included in this branch:

- `origin/main` at `eb90e3c` (already included).
- `origin/codex/leadameleon-mvp` at `3a9211e` (already included).
- `origin/lovable/prosp3ct-prototype` at `5dd321e` (merged in `f0291ec` without conflicts).

Before-merge recovery branch: `backup/before-team-merge-20261210`.

The Lovable contribution is a separate React/TanStack prototype in `prosp3ct/`, with its own package.json and test runner. It defaults to mock data; its real API adapter is an unimplemented stub. Merging its source does not switch the root Express app to that UI. The real-search app remains on port 3001. Connecting the prototype to the backend is a separate implementation task.

Root verification: `npm run check` and `npm test` (8 tests). The root test runner is explicitly scoped to `test/*.test.js` so it does not accidentally execute the prototype's Vitest setup. Use `npm run test:prototype` for the nested project's tests after installing its dependencies.

The original working checkout and port 3000 were not modified. No paid provider calls were made for this merge.

Validation after merge: root syntax checks and all 8 backend tests passed; the nested prototype's 1 Vitest routing test and production build also passed. Prototype dependencies were installed with `npm install --ignore-scripts --package-lock=false`; existing Bun lockfile and prototype sources were retained. Build outputs and node_modules remain ignored. Both port 3000 and 3001 health endpoints returned healthy. Independent review confirmed all remote branches are ancestors of the integration branch and found no material merge blockers.
