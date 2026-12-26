# Good Grounds engineering rules

These rules apply to every iteration. They draw on *The Pragmatic Programmer* and *A Philosophy of Software Design*.

- Keep changes simple and reversible. Reuse existing code and data, start with the smallest working path through the app, and fix the underlying cause. Avoid speculative features, frameworks and layers.
- Give each fact one owner. Reuse domain code and data across the UI, handbook, tools and tests. Extract a shared rule when two callers would otherwise have to change together. Similar syntax alone is insufficient.
- Hide decisions behind small interfaces. A caller should describe its goal without knowing the storage format, projection math or ranking algorithm. Keep browser effects at the edges, and explain constraints and surprising behavior in comments.
- Reduce the cost of the next change. Keep unrelated concerns independent. Preserve existing café IDs, stored settings and offline behavior. Explain any migration and recovery path before changing a persisted format.
- Verify behavior. Reproduce a defect, add a regression check and test the public behavior. Run the relevant checks in README.md. Exercise both served and portable paths when changing delivery.
- Follow the [writing style](.claude/skills/writing-style/SKILL.md) for documentation, the handbook, release notes, café notes, app text and comments.

## Required documentation pass

For each update, the lead agent must run the repository's `docs_gardener` agent after implementation and before delivery. If custom agents are unavailable, follow [.codex/agents/docs-gardener.toml](.codex/agents/docs-gardener.toml) directly. Review the results. Run `node tools/garden.mjs --write` and then `node tools/garden.mjs --check`.

Prepend a dated draft to RELEASE_NOTES.md for each iteration. Include changes, tests actually run, limitations and how the owner can review it. Keep earlier entries intact. Only mark a draft approved or released when the owner confirms it.
