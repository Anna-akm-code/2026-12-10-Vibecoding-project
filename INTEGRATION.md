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

No teammate contributions were merged when this copy was created. No changes were pushed to GitHub.
