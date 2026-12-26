# Handoff

The current state of this repository, for the next person or agent. [AGENTS.md](AGENTS.md) explains when to read and update it.

**Updated:** 2026-12-26

## State

The guide covers 194 cafés in 82 cities. [RELEASE_NOTES.md](RELEASE_NOTES.md) records what changed in each iteration, what was tested and what the owner still needs to review. Every entry is a draft until the owner approves it.

## In progress

| Task | Branch | Who | Where it stands |
| --- | --- | --- | --- |
| Combine the redesign with `develop` and revise the writing | `claude/youthful-ramanujan-gfixta` | Claude Code | Pull request 4 is open and waiting for the owner. This file was added on top of that branch, so merge the pull request first. |

## Next

1. The owner reviews and merges pull request 4.
2. The owner turns on GitHub Pages and runs the **Publish guide** workflow, which has never been run.
3. Test the published guide on an iPhone, including installation, Near me and offline use.

## Good to know

- Bookmarks and notes exist only in each person's browser. Changing a café `id` or a storage key loses them.
- After changing anything in `public/`, run `node tools/garden.mjs --write`. Otherwise the offline copy is out of date and the documentation check fails.
- Iteration numbers in the release notes were once used twice, by two branches. Check both the notes and the open branches before choosing the next number.
- Publishing makes the guide public, even though the repository is private.
