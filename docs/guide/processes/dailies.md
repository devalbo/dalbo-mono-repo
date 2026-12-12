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
skip of part 1, the since, the load, the preconditions and what findings led to taken from its
answers: cl-ops1 msgs 6 and 8): a no-op part is
listed each day, so what isn't checked is seen.

## The parts

| #   | Part                        | Here                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Stands            |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 0   | The changelog               | what landed on `main` since the last daily (below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | runs              |
| 1   | `main`'s checks, new flakes | `pnpm check` at `main`'s head, and the `@e2e` scenarios in it once slice-002 lands (on `main` today: `pnpm check` without them; cl-ops1 msg 5); a flake flagged ⚑ until a history of runs is kept; skipped when a candidate's `pnpm check` already ran at `main`'s head that day, naming that run's `landing.md` line                                                                                                                                                                                                                          | runs              |
| 2   | Tests-only exports          | no tool; one would be a dependency, the maintainer's to approve                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | no-op ⚑           |
| 3   | Docs in step with code      | each command against its `.feature`; the links (until slice-003a's link check); every doc's code fences paired ([records](records.md), Checkpoints 3); the catalog moved to part 10                                                                                                                                                                                                                                                                                                                                                            | by hand           |
| 4   | Dependencies                | `pnpm outdated -r`; Node and pnpm against their latest; no CI workflows here, so no Actions                                                                                                                                                                                                                                                                                                                                                                                                                                                    | runs              |
| 5   | Fresh property seeds        | no property tests                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | no-op             |
| 6   | A timing, against a ceiling | `DALBO_TIMINGS=1 pnpm dalbo slices`, each store's time, once slice-002 lands (on `main` today: `dalbo slices`'s wall time, ⚑); with the machine's load (`uptime`) beside it; no ceiling yet                                                                                                                                                                                                                                                                                                                                                    | recorded          |
| 7   | Upstream issues waited on   | none known; the list kept, empty                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | no-op, empty list |
| 8   | Smells, every type          | code smells: `npx oxlint -c .oxlintrc.smells.json packages` (no check runs it yet, slice-010), the counts by rule and folder, what the code did kept apart from what the rules did; and every other type ([smell](../concepts.md#smell-and-its-types)): process, move and the rest, the open ones and those seen since, by type, until `dalbo smells` (item 62) (devalbo, 2026-12-12: "it should be monitored as part of daily ops")                                                                                                           | runs; by hand     |
| 9   | Branches behind `main`      | each open slice branch, and how far behind `main` it is (`git rev-list --count <branch>..main`); one behind is suggested to its owner, through the maintainer, to merge `main` back in ([P20](../practices.md); devalbo, 2026-12-12: "another good dailies check is to suggest branches staying up to date with main")                                                                                                                                                                                                                         | runs              |
| 10  | The catalog against dalbo   | `commands.md`, the ideal, against `dalbo help`, what's built: each command's status checked (marked built and not, built and not marked), what's still unbuilt by status, the wishes made since (`wishes`, item 60, by hand: `concept-store.md`), and use: `by-hand.md`'s lines since, by command and agent, until `dalbo usage` (item 61) (devalbo, 2026-12-12: "an important daily would become matching this catalog (the ideal state) with the current implementation and calling out mismatches/what isn't implemented as well as usage") | by hand           |

## The steps

1. **Ask** the maintainer, once a day, for what the scribe can't run itself: its worktree at
   `main`'s head (`git switch --detach main`, a git write), and any part that reaches the network.
2. **Check the preconditions, once, before any part:** Node, the worktree's head at `main`'s, the
   author set, the network allowed for the parts that need it. A failed one stops the run before
   it starts, saying which (bfg lost a run to a setup problem that failed three parts in under a
   minute; cl-ops1 msg 8).
3. **The changelog:** read what landed on `main` since the last daily, `main`'s first-parent
   commits from the commit the last daily ended at, and what moved in dalbo's facts
   (`pnpm dalbo slices`); write it grouped by who would notice it: dalbo's commands, the stores and
   formats, the process and rules, the user guide, plans landed; then what's in flight, not on
   `main`. It ends with the commit it reached, where the next one starts.
4. **Run the parts** in order, each to its end: a part that fails doesn't stop the rest, and a skip
   says why. **Each part's findings with a since:** what was added and what was removed since the
   last daily, which is what keeps a long list readable day to day. The daily gets a **Parts** section after the changelog: each part's verdict (passed,
   failed, skipped, no-op), the head it ran at, how long it took, what it found, and each ⚑, what
   it couldn't check.
5. **Send each finding** through the maintainer to whoever owns what it's about; a finding is never
   a failure of the day. **Note what each led to:** the finding's line, to whom it went, and what
   it led to, kept in the daily it was found in and updated there, so what paid is a count, not a
   reading of old reports (cl-ops1 msg 8). A dependency newer than ours goes to the maintainer as a short list, with
   what each would gain; none is bumped from the dailies (`AGENT_CONDUCT.md` §10).
6. **Archive** the daily with the records ([the records](records.md)), at least once a day, so the
   guide on `main` stays current.
