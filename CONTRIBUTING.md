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

Start a branch from `main` and keep the change focused on one problem. Include a regression test for a fix. In the pull request, explain how to reproduce the result and list checks you could not run.

For a café correction, include the business link, what you checked and when. Keep the existing café ID so saved places still resolve. To compare a proposed directory before replacing the bundled one, run `node tools/check-data.mjs /path/to/draft.json`. A valid pin can still be on the wrong block.

After a change to the directory or handbook, run `node tools/garden.mjs --write`, review the diff and repeat the checks. For delivery changes, try the served and portable versions offline. Record what you tested and what still needs review in a draft in [the release notes](RELEASE_NOTES.md).

## Code and data rights

The repository has no project license yet. The owner is reviewing rights before granting reuse. Check with the owner before submitting code for distribution. Include the source and license of any third-party material.

Keep the OpenStreetMap attribution and ODbL notices for map and directory data. Review the provenance of café notes separately. The [Barlow font license](public/fonts/Barlow-LICENSE.txt) applies to the font. Leave unpublished material outside `public/`, since the publishing workflow uploads that directory.
