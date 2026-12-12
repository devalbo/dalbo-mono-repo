# The dailies

A day's changelog of `main`, by hand until `dalbo daily` writes it (backlog item 45; practice
[P5](../practices.md)). Moved here from `docs/dalbo/system-of-record/dailies/README.md` on
2026-12-12, its names made kinds of work ([processes](README.md)). Written by the scribe.

One file a day, `docs/dalbo/system-of-record/dailies/<date>.md`, named by its date (devalbo,
2026-12-11: "i am also using the concept of dailies and writing a "daily" changelog in bfg
monorepo... let's start doing that here, maybe with a dalbo command?"; bfg-mono-repo's
`docs/history/changelog/` the model).

1. **Read** what landed on `main` since the last daily: `main`'s first-parent commits from the
   commit the last daily ended at, and what moved in dalbo's facts (`pnpm dalbo slices`).
2. **Write** it, grouped by who would notice it: dalbo's commands, the stores and formats, the
   process and rules, the user guide, plans landed; then what's in flight, not on `main`.
3. **End** it with the commit it reached, where the next one starts.
4. **Archive** it with the records ([the records](records.md)), at least once a day, so the guide on
   `main` stays current.
