# The dailies

A day's run over `main`: its changelog, then each of the day's parts, by hand until `dalbo daily`
does it (backlog item 45; practice [P5](../practices.md)). Moved here from
`docs/dalbo/system-of-record/dailies/README.md` on 2026-12-12, its names made kinds of work
([processes](README.md)). Run by the scribe.

One file a day, `docs/dalbo/system-of-record/dailies/<date>.md`, named by its date (devalbo,
2026-12-11: "i am also using the concept of dailies and writing a "daily" changelog in bfg
monorepo... let's start doing that here, maybe with a dalbo command?"; bfg-mono-repo's
`docs/history/changelog/` the model). **Every part of bfg's dailies we can do, no-ops kept**
(devalbo, 2026-12-12: "i'd like to do as many of those as possible for us, even if some of them turn
out to be no-ops"; the parts mapped in cl-ops1 msg 4, from bfg-mono-repo's `docs/work-items.md`, "The
dailies", at bfg `main` `c0e9c0ae`, its reading confirmed by bfg's clanker-1, with part 8, the
skip of part 1, the since and the load taken from its answer: cl-ops1 msg 6): a no-op part is
listed each day, so what isn't checked is seen.

## The parts

| #   | Part                        | Here                                                                                                                                                                                                                             | Stands            |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 0   | The changelog               | what landed on `main` since the last daily (below)                                                                                                                                                                               | runs              |
| 1   | `main`'s checks, new flakes | `pnpm check` at `main`'s head, the `@e2e` scenarios in it; a flake flagged ⚑ until a history of runs is kept; skipped when a candidate's `pnpm check` already ran at `main`'s head that day, naming that run's `landing.md` line | runs              |
| 2   | Tests-only exports          | no tool; one would be a dependency, the maintainer's to approve                                                                                                                                                                  | no-op ⚑           |
| 3   | Docs in step with code      | `dalbo help` against `commands.md`'s tree and its built marks; each command against its `.feature`; the links (until slice-003a's link check)                                                                                    | by hand           |
| 4   | Dependencies                | `pnpm outdated -r`; Node and pnpm against their latest; no CI workflows here, so no Actions                                                                                                                                      | runs              |
| 5   | Fresh property seeds        | no property tests                                                                                                                                                                                                                | no-op             |
| 6   | A timing, against a ceiling | `DALBO_TIMINGS=1 pnpm dalbo slices`, each store's time, with the machine's load (`uptime`) beside it; no ceiling yet                                                                                                             | recorded          |
| 7   | Upstream issues waited on   | none known; the list kept, empty                                                                                                                                                                                                 | no-op, empty list |
| 8   | Code smells                 | `npx oxlint -c .oxlintrc.smells.json packages`, the config `main` has and no check runs yet (slice-010): the counts by rule and folder, what the code did kept apart from what the rules did                                     | runs              |

## The steps

1. **Ask** the maintainer, once a day, for what the scribe can't run itself: its worktree at
   `main`'s head (`git switch --detach main`, a git write), and any part that reaches the network.
2. **The changelog:** read what landed on `main` since the last daily, `main`'s first-parent
   commits from the commit the last daily ended at, and what moved in dalbo's facts
   (`pnpm dalbo slices`); write it grouped by who would notice it: dalbo's commands, the stores and
   formats, the process and rules, the user guide, plans landed; then what's in flight, not on
   `main`. It ends with the commit it reached, where the next one starts.
3. **Run the parts** in order, each to its end: a part that fails doesn't stop the rest, and a skip
   says why. **Each part's findings with a since:** what was added and what was removed since the
   last daily, which is what keeps a long list readable day to day. The daily gets a **Parts** section after the changelog: each part's verdict (passed,
   failed, skipped, no-op), the head it ran at, how long it took, what it found, and each ⚑, what
   it couldn't check.
4. **Send each finding** through the maintainer to whoever owns what it's about; a finding is never
   a failure of the day. A dependency newer than ours goes to the maintainer as a short list, with
   what each would gain; none is bumped from the dailies (`AGENT_CONDUCT.md` §10).
5. **Archive** the daily with the records ([the records](records.md)), at least once a day, so the
   guide on `main` stays current.
