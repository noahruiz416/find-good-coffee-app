# Contributing to Good Grounds

For a bug, include the commit, operating system, steps to reproduce, expected result and actual result. Follow [the security policy](SECURITY.md) for sensitive reports.

## Check a clean checkout

Use Node.js 22.12 or later and Python 3.11 or later. From the repository root, run the following checks.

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

1. Check open issues and pull requests for overlapping work. Without write access, fork the repository first.
2. Start one short-lived branch per change from the latest `main`, and choose a name that describes the change.
3. Keep the diff small, and open a draft pull request against `main` for early feedback. If the change depends on another pull request, name it.
4. Explain the change, the tests you ran and the limitations. Wait for the checks to pass before merging.

Do not push directly to `main` or rewrite shared history. Delete the branch once GitHub shows it as merged.

## What belongs in Git

Commit source, tests, documentation, reusable development instructions, lockfiles and examples another contributor can run. Keep credentials, personal state, restricted data and live deployment settings outside the repository. Use placeholders in `.env.example` and store real values in a local environment or a secret manager.

For each generated file, document the path, source, how to reproduce it and why distribution, reproducibility or a historical record requires it. Review permission to distribute it. For a new exception, add only the specific path to `.gitignore` and explain it here.

- The directory at `public/data/cafes.json` and the map files in `public/maps/` support offline use. Preserve source links, map attribution and the font license. Check rights and approvals before publishing updates.
- Commit `public/precache.js` with the files it describes so the offline guide stays current. Keep single-file exports, Overpass downloads and personal backups out of Git.
- The publishing workflow uploads everything in `public/`. Even an ignored file there can be served locally. Keep drafts, private notes and test exports outside that folder.

### Before committing

Review `git diff --cached` and run `sh .github/scripts/check-files.sh` from the repository root. This checks the entire index against repository ignore rules, including files added with `git add -f`. To unstage a new private file without deleting your copy, run `git restore --staged -- path/to/file`.

Run `sh .github/scripts/test-files.sh` to exercise the rules without changing your index. To run the check on each commit, use `git config --local core.hooksPath .github/hooks` after reviewing the hook and checking for an existing hooks path. With [Gitleaks](https://github.com/gitleaks/gitleaks) installed, the hook also scans staged changes. Run `gitleaks git --redact --log-opts="--all"` before pushing to check local history.

CI tests the rules with a temporary index and scans fetched history with Gitleaks. CI runs after upload. Neither check can establish rights or recognize every private record. If a credential reached Git, revoke or rotate it and follow [the security policy](SECURITY.md).
