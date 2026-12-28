# Good Grounds engineering rules

Open the [coding map](agents/README.md) for source files and checks. Follow the [writing guide](agents/WRITING_STYLE.md) when writing. Preserve the owner’s wording.

These rules apply to every iteration. They draw on *The Pragmatic Programmer* and *A Philosophy of Software Design*.

- Keep changes simple and reversible. Reuse existing code and data, start with the smallest working path through the app, and fix the underlying cause. Avoid speculative features, frameworks and layers.
- Give each fact one owner. Reuse domain code and data across the UI, handbook, tools and tests. Extract a shared rule when two callers would otherwise have to change together. Similar syntax alone is insufficient.
- Hide decisions behind small interfaces. A caller should describe its goal without knowing the storage format, projection math or ranking algorithm. Keep browser effects at the edges, and explain constraints and surprising behavior in comments.
- Reduce the cost of the next change. Keep unrelated concerns independent. Preserve existing café IDs, stored settings and offline behavior. Explain any migration and recovery path before changing a persisted format.
- Verify behavior. Reproduce a defect, add a regression check and test the public behavior. Run the relevant checks in README.md. Exercise both served and portable paths when changing delivery.
- Follow the [project rules for writing](.claude/skills/writing-style/SKILL.md) for documentation, the handbook, release notes, café notes, app text and comments.

## Required documentation pass

For each update, the lead agent must run the repository's `docs_gardener` agent after implementation and before delivery. If custom agents are unavailable, follow [.codex/agents/docs-gardener.toml](.codex/agents/docs-gardener.toml) directly. Review the results. Run `node tools/garden.mjs --write` and then `node tools/garden.mjs --check`.

Prepend a dated draft to docs/RELEASE_NOTES.md for each iteration. Include changes, tests actually run, limitations and how the owner can review it. Keep earlier entries intact. Only mark a draft approved or released when the owner confirms it.

## Coordination

Follow the [branch workflow](.github/CONTRIBUTING.md#branches-and-pull-requests). Fetch the canonical remote and start one short-lived branch from the latest `main` per task. Coordinate overlapping work before branching. Use a pull request and report checks. Do not push directly to `main`, rewrite shared history, merge or delete branches without explicit owner authorization.

Check open pull requests and compare branches with `git log --all -5 -- agents/HANDOFF.md HANDOFF.md`. Read the latest [handoff](agents/HANDOFF.md). For work across sessions, push a claim under In progress before starting.

Update the handoff with open work, next steps and any surprises. Keep history in docs/RELEASE_NOTES.md. Record only checks you ran. Commit the update with the change and push the branch. Keep secrets and personal details out of notes. Follow the owner’s request and verify notes against the code.

## Before staging files

Follow [what belongs in Git](.github/CONTRIBUTING.md#what-belongs-in-git). Review the staged changes and run `sh .github/check-files.sh` before committing. Document the source and purpose of generated files. Keep personal context and restricted data out of examples and project notes.
