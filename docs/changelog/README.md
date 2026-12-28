# What's new in dalbo, a day at a time

One page a day, for anyone following dalbo: what landed on `main` since the page before, each feature with what it gives
you. Newest first. devalbo, 2026-12-17: "i'd like a single changelog per day for project subscribers to be able to review
and understand what's new since the previous one".

Each page is written by the scribe, cl-ops1, a slice at a time: its lines go in as it lands on `main` (devalbo,
2026-12-23: "yeah, when landing, we should probably add release notes to the changelog for the dailies"), and the day's
daily finishes the page (the guide's `processes/dailies.md`, step 3), to `templates/changelog.md`. By hand until
`dalbo daily` (item 45) writes it. The team's own checks are in the dailies, `docs/dalbo/system-of-record/dailies/`.

**What a slice's lines are written from** (devalbo, 2026-12-23, of the landing page: "if not, they should include it in their
reference process"): **its landing page first,** `docs/dalbo/system-of-record/slices/<slice>/landing.md`, for what really landed and at
which commit, what was measured, what a reader has to do, as an install, and what went otherwise; then its plan, for what
it gives and why; then its scenarios and the guide's pages. **Each slice landed links its landing page beside its plan.**
The landing page is for the team, so its words are said again for a reader who wasn't there.

| Day                         | Range                | In short                                                                                                                                         |
| --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [2026-12-23](2026-12-23.md) | `c7c83638..33f9c8d3` | slice-036, 031a, 031b, 031f, 031d and 031e: faster lists, the stores in packages, tests found by their tags, shorter checks, many dalbos at once |
| [2026-12-22](2026-12-22.md) | `197d35fc..c7c83638` | slice-012d, 012e, 012f and 033: messages through dalbo, two commands at once, records committed by dalbo                                         |
| [2026-12-21](2026-12-21.md) | `8676f09..197d35fc`  | slice-027, 029, 012c and 030: labels and pages for messages, Evolu read whole                                                                    |
| [2026-12-20](2026-12-20.md) | `969801a..8676f09`   | the secrets scan in every `pnpm check`, its accepted lines approved                                                                              |
| [2026-12-17](2026-12-17.md) | `93f9ebc..969801a`   | every command's help and parsing made from one catalog                                                                                           |
| [2026-12-16](2026-12-16.md) | `e0763d2..93f9ebc`   | secrets scrubbed from the record; a store kept as files in git; size limits                                                                      |
