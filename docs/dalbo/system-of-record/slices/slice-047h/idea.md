# slice-047h: each landing keeps a record of every test

An idea, by cl-albo1, 2026-12-29 (UTC). Not designed. Added 2026-12-29, `vfA2Sm5B`, under slice-047. Behind what slice-049 waits for.

**Asked for by devalbo, 2026-12-29:** "for the test records, i feel like we could log it via the runner instead somehow... i'm also questioning if we've ever discovered something useful checking/comparing the individual test names"; then, to cl-ops1's four points, "yes" (cl-ops1/1309).

## What's wrong today

- **A landing lists every test twice,** 1 m 48 s each time, by starting every package's tests with none of them run: once for `counts:keep`, once for `tests:kept`. The check has just run those same tests.
- **The names compared have found nothing.** In 28 landings' records, 27 with one before to compare with, no test was found lost by mistake. Many said to be gone weren't: 556 of 564 at slice-023k (cl-ops1/1309).

## What done means: agreed (ask 247)

devalbo, 2026-12-29: "yes... didn't we have a slice for recording these histories somewhere? i feel like a landing record/log is like that".

1. **Each landing has a record, kept in git with its counts, of every test in its check:** its name, the file it's in, how it ended, and how long it took (devalbo, 2026-12-29: "can't we have a landing record where we record each test, its location, and its time to run?"). Where a suite came from the cache, its times are those of the run that passed, and the record says so.
2. **A landing says where a package has fewer tests of any one kind than at the landing before.** It names none, and fails nothing.
3. **Making the record takes a few seconds,** from what the check has written already, and no landing lists the tests again.
4. **`pnpm quick` still names each test a branch takes out,** for its reviewer, as today.
5. **What only `pnpm tests:kept` used is taken out,** the counts kept so far stay, and the next ones compare with them.

**By kind, and not by package alone,** since five property tests gone beside ten more unit tests would read as five more. devalbo asked for both, 2026-12-26: "count tests per package and per type".

**What it can miss:** one test taken out and another put in, of the same kind in the same package. `quick` names that one, on its branch.

## For the design

- **Nothing else does this** (devalbo, 2026-12-29: "yes, assuming there's nothing redundant"; every slice's name looked through). Three are near it: slice-047f compares names, and this takes the place of that at a landing; slice-031i splits a scenario's time into its parts, and this has the whole of each test's, of every kind; slice-023i finds tests that say nothing for 30 seconds, in the daily.

- **It goes where the other histories are, slice-023h's:** `historic/runs/<commit>/` on `records`, beside each checker's counts, written by the same `pnpm counts:keep`. So it's one more file there, `tests.json`, and no new place or command. slice-031i, being built, adds `scenario-times.json` to that folder. `pnpm counts:trend`, which compares any two commits, is what would say where a package has fewer.
- **Two items are about the same histories:** 280, a run's history in dalbo's store and commands, and 360, where it's kept as a workspace's setting. This asks for neither first, and its file is one more that they'd take.

- **Most of it is written already.** Each suite leaves Vitest's own report in its package, `.check/numbers/<kind>-tests.json`: each test's name, file, how it ended and its milliseconds. Looked at in the candidate's folder after slices 062 and 063's check. Nothing keeps it: the next run writes over it, and it isn't an output of its task, so a suite taken from the cache leaves an old one there, or none.
- **Its size:** 9,469 tests, the stress cases among them; today's list of them, with no times, is 2.4 MB, 0.2 compressed. Written closer, as slice-031i's times are, it's less.
- **A time is the computer's doing as well as the test's,** so the record has how busy it was, and no landing fails for a slow test. slice-031i says where a scenario's time goes, and keeps its own; the two shouldn't both keep the whole.

- **The preset's reporter hears each test end** (`progressTold.ts`), and slice-023i, approved and not built, writes a file for each run from the same place. One file for both, or each says why not.
- **A cached suite doesn't run,** so its log has to be one of the task's outputs, for moon to put back.
- **A test is run once for each store,** and is one test: `recordOf` counts it once today. Its log has each.
- **The stress cases and what the daily alone runs** aren't in a landing, so theirs come from the daily, and a landing says which kinds it didn't count.
- **A suite stopped partway** has a log that isn't whole: it's never counted as fewer.
- **`counts:keep` takes the log** for its `tests-kept` row, whose name then changes.
- **Takes the place of item 334** (D87), "under another heading": with no names compared at a landing, there's nothing to say it of. If `quick` says it too, it's kept for that.
