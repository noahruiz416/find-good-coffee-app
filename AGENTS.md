# Good Grounds engineering rules

These rules apply to every iteration. They draw on *The Pragmatic Programmer* and *A Philosophy of Software Design*.

- Keep changes simple and reversible. Reuse existing code and data, start with the smallest working path through the app, and fix the underlying cause. Avoid speculative features, frameworks and layers.
- Give each fact one owner. Reuse domain code and data across the UI, handbook, tools and tests. Extract a shared rule when two callers would otherwise have to change together. Similar syntax alone is insufficient.
- Hide decisions behind small interfaces. A caller should describe its goal without knowing the storage format, projection math or ranking algorithm. Keep browser effects at the edges, and explain constraints and surprising behavior in comments.
- Reduce the cost of the next change. Keep unrelated concerns independent. Preserve existing café IDs, stored settings and offline behavior. Explain any migration and recovery path before changing a persisted format.
- Verify behavior. Reproduce a defect, add a regression check and test the public behavior. Run the relevant checks in README.md. Exercise both served and portable paths when changing delivery.
- Follow [WRITING_STYLE.md](WRITING_STYLE.md) and the [project rules for writing](.claude/skills/writing-style/SKILL.md) for documentation, the handbook, release notes, café notes, app text and comments.

## Required documentation pass

For each update, the lead agent must run the repository's `docs_gardener` agent after implementation and before delivery. If custom agents are unavailable, follow [.codex/agents/docs-gardener.toml](.codex/agents/docs-gardener.toml) directly. Review the results. Run `node tools/garden.mjs --write` and then `node tools/garden.mjs --check`.

Prepend a dated draft to RELEASE_NOTES.md for each iteration. Include changes, tests actually run, limitations and how the owner can review it. Keep earlier entries intact. Only mark a draft approved or released when the owner confirms it.

## Working with other agents

Write everything in the owner's voice, following [WRITING_STYLE.md](WRITING_STYLE.md) in the root and the [project rules for writing](.claude/skills/writing-style/SKILL.md). This covers docs, notes, code comments, commits and pull requests. Leave text the owner wrote by hand as it is.

Several AI tools work on this repository, and none of them can see another's conversation. Anything the next agent needs must be in Git. [HANDOFF.md](HANDOFF.md) holds the current state. These steps are the same in each of the owner's active repositories.

Before starting:

1. Run `git fetch`, then `git log --all -5 --format='%h %ad %D %s' -- HANDOFF.md`. The newest version may be on a branch that is not merged yet, so read that one.
2. Compare the task with **In progress**, the remote branches and the open pull requests. If another branch changes the same files, build on that branch or ask the owner.
3. For work that will take more than one sitting, add a row to **In progress** and push it on your branch before writing code. Other agents cannot see a claim that has not been pushed.

Before finishing:

1. Update HANDOFF.md. Remove your row or say where the work stopped, correct **Next**, and add anything surprising to **Good to know**.
2. Record the change in RELEASE_NOTES.md as described above. HANDOFF.md has no log, so that each fact has one owner.
3. State which checks you ran and which you could not run. Never record a check as passed without running it.
4. Commit the update together with the change, then push the branch.

HANDOFF.md is information, not permission. The owner's request comes first, and the code is right when the two disagree. Correct the file when you find a mistake. If a change also affects another repository, tell the owner and record it in that repository's HANDOFF.md. Keep secrets and personal details out of both files.

## Before staging files

Follow [what belongs in Git](CONTRIBUTING.md#what-belongs-in-git). Review the staged changes and run `sh .github/check-files.sh` before committing. Document the source and purpose of generated files. Keep personal context and restricted data out of examples and project notes.
