# Contributing to Good Grounds

For a bug, include the commit, operating system, steps to reproduce, expected result and actual result. Follow [the security policy](SECURITY.md) for sensitive reports.

## Check a clean checkout

Use Node.js 24 and Python 3.11 or later. From the repository root, run the following checks.

```sh
node tools/check-data.mjs
node --test
python3 -m unittest discover -s tests
node tools/garden.mjs --check
```

To try the guide, run `python3 app.py --no-open` and visit http://127.0.0.1:8765. Use a separate browser profile for tests that change saved places.

## Prepare a change

Include a regression test for a fix. In the pull request, explain how to reproduce the result and list checks you could not run.

For a café correction, include the business link, what you checked and when. Keep the existing café ID so saved places still resolve. To compare a proposed directory before replacing the bundled one, run `node tools/check-data.mjs /path/to/draft.json`. A valid pin can still be on the wrong block.

After a change to the directory or handbook, run `node tools/garden.mjs --write`, review the diff and repeat the checks. For delivery changes, try the served and portable versions offline. Record what you tested and what still needs review in a draft in [the release notes](../docs/RELEASE_NOTES.md).

## Code and data rights

The repository has no project license yet. The owner is reviewing rights before granting reuse. Check with the owner before submitting code for distribution. Include the source and license of any third-party material.

Keep the OpenStreetMap attribution and ODbL notices for map and directory data. Review the provenance of café notes separately. The [Barlow font license](../public/fonts/Barlow-LICENSE.txt) applies to the font. Leave unpublished material outside `public/`, since the publishing workflow uploads that directory.

## Branches and pull requests

We use [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow). Keep `main` ready to release. Send changes through pull requests and never force-push to `main`. Use one short-lived branch per change, including fixes and documentation. There is no routine `develop` step.

1. Check open issues and pull requests for overlapping work. With write access, clone the repository as `origin`. Otherwise fork it, clone your fork as `origin` and add the original repository as `upstream`.
2. Start with a clean checkout. Run `git fetch --prune origin` and `git switch --no-track -c fix/short-description origin/main`. For a fork, substitute `upstream` for `origin` in both commands. Choose a name that describes the change. After committing, push with `git push -u origin HEAD` and open a pull request against the original repository’s `main`.
3. Keep the diff small. Open a draft for early feedback. If the change depends on another pull request, name it and target its branch until it merges. Then retarget to `main`, review the diff again and rerun checks. Merge the latest base into a shared branch to resolve conflicts. Never rewrite shared history.
4. Explain the change, tests and limitations. Review the complete diff and wait for applicable checks to pass. A solo maintainer can merge after self-review. With a team, get approval from another maintainer and resolve review comments first. Review fork changes without exposing secrets or granting untrusted code write access.
5. A maintainer merges using the repository’s configured method. Prefer a merge commit for a series of useful commits or dependent branches. Squash a single change with temporary commits when appropriate. Tag releases on `main`. Keep a maintenance branch only for a supported older version.

### After merge

Confirm GitHub shows **Merged** and that the branch tip has no later work or dependent pull requests. Delete the finished topic branch on GitHub if it is yours to remove. Leave forks, protected branches and active release lines alone. Closing a pull request alone does not establish a merge.

Run `git switch main`, `git fetch --prune origin` and `git merge --ff-only origin/main`. With a fork, fetch both remotes and fast-forward to `upstream/main`. Use `git branch -d <topic>` for the local copy. After a squash or rebase, Git may refuse. Verify the merged diff and check for unpublished work before considering removal. Start the next change from the updated base.

## What belongs in Git

Commit source, tests, documentation, reusable development instructions, lockfiles and examples another contributor can run. Keep credentials, personal state, restricted data and live deployment settings outside the repository. Use placeholders in `.env.example` and store real values in a local environment or a secret manager.

For each generated file, document the path, source, how to reproduce it and why distribution, reproducibility or a historical record requires it. Review permission to distribute it. For a new exception, add only the specific path to `.gitignore` and explain it here.

- The directory at `public/data/cafes.json` and the map files in `public/maps/` support offline use. Preserve source links, map attribution and the font license. Check rights and approvals before publishing updates.
- Commit `public/precache.js` with the files it describes so the offline guide stays current. Keep single-file exports, Overpass downloads and personal backups out of Git.
- The publishing workflow uploads everything in `public/`. Even an ignored file there can be served locally. Keep drafts, private notes and test exports outside that folder.

### Before committing

Review `git diff --cached` and run `sh .github/check-files.sh` from the repository root. This checks the entire index against repository ignore rules, including files added with `git add -f`. To unstage a new private file without deleting your copy, run `git restore --staged -- path/to/file`.

Run `sh .github/test-files.sh` to exercise the rules without changing your index. To run the check on each commit, use `git config --local core.hooksPath .githooks` after reviewing the hook and checking for an existing hooks path. With [Gitleaks](https://github.com/gitleaks/gitleaks) installed, the hook also scans staged changes. Run `gitleaks git --redact --log-opts="--all"` before pushing to check local history.

CI tests the rules with a temporary index and scans fetched history with Gitleaks. CI runs after upload. Neither check can establish rights or recognize every private record. If a credential reached Git, revoke or rotate it and follow [the security policy](SECURITY.md).
