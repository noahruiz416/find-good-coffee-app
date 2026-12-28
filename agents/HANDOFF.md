# Handoff

The current state of this repository, for the next person or agent. [AGENTS.md](../AGENTS.md) explains when to read and update it.

**Updated:** 2026-12-28

## State

The guide covers 194 cafés in 82 cities. [RELEASE_NOTES.md](../docs/RELEASE_NOTES.md) records what changed in each iteration, what was tested and what the owner still needs to review. Every entry is a draft until the owner approves it.

Iterations 18 through 20 are on `main`. Drafts 21 and 22 cover contributor instructions and file checks on `codex/open-source-readiness`. See the release notes for tests and limitations.

## In progress

| Task | Branch | Who | Where it stands |
| --- | --- | --- | --- |
| None | | | |

## Next

1. Review the rights to the code, directory, maps and font before publication. Confirm a private reporting channel.
2. The owner turns on GitHub Pages and runs the **Publish guide** workflow, or uploads `public/` to another HTTPS host.
3. Test the published guide on an iPhone, including installation, Near me, offline use, and saving and restoring a backup file.
4. Recheck the café entries against their sources. Every entry was last checked between December 12 and 14, 2026, and the app marks them **Due for review** from March 12, 2027.

## Good to know

- Bookmarks and notes exist only in each person's browser. Because of this, changing a café `id` or a storage key loses them.
- Every save writes a complete list. Code that adds a stored setting must also add it to `decode`, `combine` and `saveAll` in `preferences.js`, and `app.js` must call `mergeSaved` before saving. Otherwise two open windows can erase each other's changes.
- A window that still runs iteration 19 or earlier does not notice other windows and overwrites what they saved. Because of this, close old windows and old exported files before using the new version.
- A new release takes effect only after every open window of the guide is closed, so reloading is not enough.
- After changing anything in `public/`, run `node tools/garden.mjs --write`. Otherwise the offline copy is out of date and the documentation check fails.
- Two branches once used the same iteration number in the release notes. Because of this, check both the notes and the open branches before choosing the next number.
- `WRITING_STYLE.md` is a copy of the guide in the project hub. Change it there first, and then copy it here unchanged.
- Publishing makes the guide public, even though the repository is private.
