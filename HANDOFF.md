# Handoff

The current state of this repository, for the next person or agent. [AGENTS.md](AGENTS.md) explains when to read and update it.

**Updated:** 2026-12-27

## State

The guide covers 194 cafés in 82 cities. [RELEASE_NOTES.md](RELEASE_NOTES.md) records what changed in each iteration, what was tested and what the owner still needs to review. Every entry is a draft until the owner approves it.

## In progress

| Task | Branch | Who | Where it stands |
| --- | --- | --- | --- |
| Audit saved-data safety, offline updates and accessibility, and fix what is found | `claude/sharp-maxwell-ig09au` | Claude Code | Started December 27, 2026 |

## Next

1. The owner turns on GitHub Pages and runs the **Publish guide** workflow, or uploads `public/` to another HTTPS host.
2. Test the published guide on an iPhone, including installation, Near me and offline use.

## Good to know

- Bookmarks and notes exist only in each person's browser. Changing a café `id` or a storage key loses them.
- After changing anything in `public/`, run `node tools/garden.mjs --write`. Otherwise the offline copy is out of date and the documentation check fails.
- Iteration numbers in the release notes were once used twice, by two branches. Check both the notes and the open branches before choosing the next number.
- Publishing makes the guide public, even though the repository is private.
