# slice-022a: the rebuild's test split and measured, in memory by node:vfs, and every kind's test files run together

Branch `slice-022a-rebuild-test`. Built by cl-rv1, signing as `cl-rv1`; reviewed by cl-vk7 (devalbo, 2026-12-15: "i'm fine with rv1/vk7 pairing"). Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`'s rebuild tests (`tests/integration/storeRebuildHeld.test.ts`, `tests/helpers/olderStores.ts`), new
unit tests of the rebuild in `tests/unit/rebuild/` with a `node:vfs` provider of their own, dalbo's unit run's config;
`packages/vitest-preset` (`fileParallelism` per kind, the measuring helper, their tests); the test files a flake shows in;
the guide's concepts, "The kinds of test, and coverage". Nothing dalbo does or prints changes, and `src/` is unchanged
unless Design 2's fallback is taken, which comes back to devalbo first. The secret tests, the property pattern and the
push scan are slice-022c's.

**State: approved by devalbo, 2026-12-16 ("i approve", after reading it folded), and by cl-rp1 (rounds 2 and 3, msgs 92 and 93); to be started from `main` by cl-rv1.**

**Waits on:** slice-012a on `main` (landed, `fc30e9d`).

## Why this slice

- **One integration file is over a third of the run.** `storeRebuildHeld.test.ts`, slice-003a2c's `facts migrate` rebuild,
  took 96 s of the integration run's 260 at slice-012a's reconciliation (14 tests, about 7 s each, the slowest 9.1 s), with
  the files run one at a time (`fileParallelism: false`, the preset's). Its data is a small fixture in a temp folder, so the
  time isn't data: an inference, to measure, that it's spawns, migrations, and kills after a time (`killedAfter(ms)`, 300
  ms to 2,500 ms), which the style guide's "a test kills at a point it can reach, never after a time" is against, and item
  88's flakes come from. devalbo: "can we make an in-memory store for that test with a virtual file system?"; then "can we
  do it right after 12a?".
- **The machine idles while the checks run.** Every kind of test but the unit tests runs its files one after another;
  watching slice-012a's candidate, devalbo: "integration tests still running, but machine load is low... we should maybe
  step it up" (cl-ops1 msg 139; item 123).
- **Timings kept, for the trend:** "it's good to get timing measurements as part of these tests, not for accuracy, but to
  help monitor trends and identify rough regions of time" (devalbo; item 118).

## Interview

| When       | Asked                                                  | Answered, in their words                                                                                                               | Where it's written    |
| ---------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 2026-12-15 | An in-memory store for the rebuild test?               | "can we make an in-memory store for that test with a virtual file system?"                                                             | Design 2.             |
| 2026-12-15 | When?                                                  | "can we do it right after 12a?"                                                                                                        | The roadmap's order.  |
| 2026-12-15 | Timings in the tests?                                  | "not for accuracy, but to help monitor trends and identify rough regions"                                                              | Designs 1 and 4.      |
| 2026-12-15 | Who builds it?                                         | "i'm fine with rv1/vk7 pairing"                                                                                                        | The head.             |
| 2026-12-15 | Its shape?                                             | "Two subslices (Recommended)", no halves; then, of this one, "Two landings (Recommended)", "Rebuild first", "022a and a new 022c"      | The head; slice-022c. |
| 2026-12-15 | A kind that can't run its files together yet?          | "List and approve it (Recommended)"                                                                                                    | Design 3.             |
| 2026-12-15 | A flake that running files together shows?             | "Fixed in 022a (Recommended)"; a deep one "Back to you (Recommended)"                                                                  | Design 3.             |
| 2026-12-15 | A RAM disk for one measuring run?                      | "i'm not sure that we can't find some virtual/in-memory fs library/utility instead... don't want to be mac specific"                   | Design 1: none.       |
| 2026-12-15 | The rebuild moved onto a port, to be tested in memory? | "i'm intending this files port to only be for the new json store"; "isn't there a vfs type of thing i read about a little while back?" | Design 2: `node:vfs`. |
| 2026-12-15 | SQLite's own file IO?                                  | "sqlite IO i'm happy to leave to our sqlite implementation/library selection and implementation"                                       | Design 2.             |
| 2026-12-15 | How it got this way?                                   | "retro about how this implementation got through prior validation/verification"                                                        | Design 5.             |

## Goal

The rebuild test proves what it proves now, every stopping point held exactly, in a fraction of the time; every kind's test
files run together where they can; and the tests keep their own timings, so what grows shows.

## Done when

- [x] **Measured first:** the rebuild's steps timed three ways, in process on memory, in process on the disk, and through
      the binary on disk; what the 96 s is spent on, the disk's share and the spawns', said in the plan's record before
      Design 2's real-disk cases are cut. _Why:_ the split rests on an inference to test.
- [x] **Every stop in memory:** the rebuild run under `node:vfs`, stopped at each of its writing operations in turn, each
      stop's outcome named in a table by N and held; the calls counted. Unit tests, counted toward coverage at 100%. _Why:_
      every stopping point, not the few a timer happens to hit.
- [x] **Its power cuts on the real binary and disk** (by A15: none on the disk; every stop held in memory): three kills, each no earlier than a file appearing, never after a
      time; `killedAfter(ms)` gone. _Why:_ the disk's own behaviour held, without item 88's timing flake.
- [x] **Every kind's files together, or listed:** each kind's `fileParallelism` set in the preset, its tests passing; a kind
      that can't yet listed and approved; a flake found fixed, or a deep one taken to devalbo.
- [x] **The integration run's time,** `storeRebuildHeld`'s and the whole's, the wall clock, before and after, in the record.
- [x] **Timings kept inside the tests,** a file per test file beside the run's report, never asserted on (item 118).
- [x] **The docs:** the concepts' "The kinds of test, and coverage" and the style guide where they change; the plan's record.
- [ ] Reviewed by cl-vk7 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Measured first, three ways** (devalbo: "don't want to be mac specific"; cl-rv1 msg 163, 3; cl-rp1 msg 90, 6). The
   rebuild's steps timed in process on memory (Design 2's layer), in process on the real disk with nothing mounted, and
   through the binary on disk, as `storeRebuildHeld` runs it. Memory to disk is the disk's share; in process to the binary
   is the spawns' and Node's start. No RAM disk and nothing tied to one platform. What the 96 s is spent on goes in the
   plan's record before Design 2's real-disk cases are cut, and decides how many there are. The measuring helper goes in
   `dalbo-vitest-preset` (cl-rv1 msg 162, 1), with its own tests, the package's coverage at 100%.
2. **The rebuild in two layers,** what it proves unchanged: a stop leaves the old store or the new, never half, and the next
   run finishes.
   - **In memory, by `node:vfs`, the rebuild's code unchanged** (devalbo's three answers above). Node's own module,
     experimental, behind `--experimental-vfs`, on our Node 26.14.0: `vfs.create()` gives an in-memory tree, and `mount()`
     a path whose ordinary `node:fs` and `node:fs/promises` calls reach it. It reaches every file operation
     `facts/layout/rebuild.ts` makes (lines 76 to 119): folders made, writes, reads, a file's `cp` with timestamps,
     `rename` of a file and of a folder, `rm` recursive (cl-rp1 msg 93 and cl-rv1 msg 164, each run on scratch, nothing
     kept). So `src/` doesn't change, and `Files` stays the JSON store's alone.
     - **What's outside the layer** (cl-rv1 msg 164): a folder's `cp` with `recursive`, which `backup.ts` line 159 uses for
       `facts migrate`'s backup (`ENOTDIR` under the mount), and SQLite's own writes, which build the new store in
       `dalbo-store-importing/` (`ERR_SQLITE_ERROR` on the mount). So the layer starts at the rebuild, the backup given
       as taken, and the new store's build is given by the fakes `FolderPorts` already takes (`fakeRebuild.ts`'s way);
       the old store's read stays real SQLite in a temp file (devalbo: SQLite's IO is its implementation's). A stop
       inside SQLite's write, or the backup's, is the real-disk layer's.
     - **Stops, held exactly** (cl-vk7 msg 148, 6 and 7; cl-rp1 msg 93, 10): a provider of the test's own (a
       `MemoryProvider` subclass) fails at its N-th writing operation, for every N the rebuild makes. It counts the
       writing primitives at one level, `mkdir`, `open` for writing, `rename`, `rm` and `copyFile`, once each, reads
       never, since one `fs` call reaches several provider calls. The test asserts how many it saw, at least the steps
       named today, so a seam moved from under it fails. Each N's outcome is named in a table: the old store, the new,
       or `STORE_PARTWAY` refused then finished on the next run; never "either is fine".
     - **Run so** (cl-rp1 msg 93, 11 to 13; cl-rv1 msg 164, 3): the flag by `execArgv` on dalbo's unit run alone, the
       experimental warning silenced there (`--disable-warning=ExperimentalWarning`), so these count toward coverage;
       every other run and package without it. `mount()` takes its own path (`/dev/null/vfs/<n>`), and a rename out of
       it is `EXDEV`, so each test's store folder sits at least one level under the mount, its `backups` beside it inside.
       The tests and their provider go in a new `tests/unit/rebuild/` (`tests/unit` from 8 entries to 9;
       `tests/unit/facts` and `tests/helpers` are held by the ratchet).
     - **The fallback** if `node:vfs` proves unworkable at the build, or its API moves at a Node upgrade: a seam of
       its own under `rebuild.ts`, the Node implementation behind `FolderPorts.rebuilding` (`adapters/facts.ts:110`), so
       its steps can be faked below the port as the port is faked above (`fakeRebuild.ts`). A code change, so it comes
       back to devalbo first, never worked round (restated 2026-12-16, cl-rp1 msg 94: the rebuild doesn't bypass the
       port; it's the port's Node side).
   - **On the real binary and disk, three kills** (cl-vk7 msg 148, 8): as the aside folder appears (between the moves), as
     the new store's first file appears, and as SQLite's `-wal` appears, each by watching the folder (`fs.watch`) and
     killing then. A watch is coalesced on some platforms, so each kill is "no earlier than" its file, and each test asserts
     only what holds at any later point. For the disk's own renames and partial writes, which memory has none of.
     `killedAfter(ms)` and its seven timed stops go.
3. **Every kind's files run together** (devalbo: "we should maybe step it up"; cl-rp1 msg 90, 2 and 5). The switch is
   `fileParallelism`, set per kind in the preset's `ownRunFor` (`preset.ts:103`, held by `preset.test.ts:91`), the preset
   every package uses; vitest: "Setting this to `false` will override `maxWorkers` option to `1`", so `maxWorkers` only
   where a kind needs a cap. First the reasons for `false` are read, anything shared under `tmpdir`, the pending file's
   path, `TEST_DALBO_NOW`, a port (cl-ops1 saw one in use in `judged.test.ts`; cl-rv1 finds none fixed there, msg 162, 2):
   whatever the reading finds is mended. **A kind that can't yet** is listed, with why, and approved by devalbo, as the
   ratchets' lists are, and comes off when it can. **A flake that running together shows is fixed here,** made
   deterministic at an event the test reaches, item 88's two among them if they show; **a deep one,** a design flaw
   rather than a timer or a shared folder, keeps its kind listed and goes to devalbo as a question. With files together,
   a run's time is its wall clock, not a sum of file times.

   **Amended, A13, 2026-12-16** (devalbo, of cl-rv1 msg 172's finding that no test removes its temp folder: "why can't we
   delete the leftover tmp folders now?", then "22a now"; cl-albo1 msg 404): **every test's temp folder removed when it's
   done.**
   1. **One helper** for a test's temp folder, in `dalbo-vitest-preset` beside the timings helper, so every package
      takes it: it makes the folder under `tmpdir()` and removes it when the test or file is done (`onTestFinished` or
      `afterAll`, the choice said), recursive and forced, a removal that fails said, never hidden; its own tests, the
      package at 100%.
   2. **Every test's temp folder through it:** by `mkdtemp` with no removal beside it, dalbo's helpers `realDalbo.ts`
      (`freshFolder`), `heldStores.ts`, `invented.ts`, `parityStores.ts`, `versionOne.ts`; dalbo's unit tests
      `adapters/facts`, `facts/evoluStore`, `kindsStores`, `sqliteStore`, `v1`; the preset's `exclusions` and `preset`
      tests; and those that remove their own already, so there's one way.
   3. **Held, not hoped:** a bare `mkdtemp` in a package's `tests/` refused by the lint (`no-restricted-imports`, or what
      oxlint has, said), the helper's own file excepted; `src/`'s two (`migrations.ts`, `readOld.ts`) are the code's and
      already remove theirs.
   4. **Checked:** a whole run (unit, integration, property, scenarios) with `TMPDIR` a fresh folder leaves nothing, the
      number before and after in the record.
      At step 4, beside this Design's reading of what's shared under `tmpdir`; past a step, a plan change. Not in it:
      `:memory:` SQLite (item 128).

4. **Timings inside the tests** (item 118): Design 1's helper, used by the rebuild's tests and open to any integration
   test, writes each step's name and milliseconds to a file of its own per test file beside the run's report
   (`.check/numbers/`), so workers running together don't collide (cl-vk7 msg 148, 11); never asserted on. The view of
   them is item 118's, later.
5. **For the retro, by name** (devalbo: "retro about how this implementation got through prior validation/verification"):
   why a port's Node implementation with many steps of its own, `rebuild.ts` behind `FolderPorts.rebuilding`, was tested
   only through the binary and timers, when the core's side of the port is faked whole with its stops (`fakeRebuild.ts`);
   beside the principles' "hard to test is a design fault". And how a premise went to devalbo unchecked: cl-rp1's round 1
   said the port was used by nothing, from a grep for its name, which missed `Facts` extending it; it shaped devalbo's
   first answer on this slice ("refactor in 22a"), corrected in round 4 (cl-rp1 msg 94; restated 2026-12-16).
   **Amended, A14, 2026-12-16** (devalbo's interview on F1, cl-rv1 msg 173 and ask 3: "In slice-022a", "Progress file
   first", "This one only"): **what the test finds in `src/` is fixed here, `src/` changing for that alone.** F1, the
   loop between `--reviewed` (`MIGRATE_NOT_STARTED`) and the first run (`STORE_PARTWAY`) when Evolu's second run is
   stopped removing `dalbo-store-migrating/`: `rebuild.ts`'s `remove` deletes `steps.json` first, then the rest, so its
   going is the one moment the migration is done. Held by `secondRun.test.ts` at every stop, failing without it at stop 14. Only this removal: the other recursive removals aren't read for the same here.
   **Amended, A15, 2026-12-16** (devalbo, of cl-rv1 msg 178 and ask 4, the watch's kills landing after the run on macOS:
   "yeah, i don't think we need disk kills at all"; then, asked why not: no reason found, cl-rv1's answer in the story):
   **no kills on the disk.** Design 2's three file-appearing kills, and with them `killedAfter(ms)`, its seven timed
   stops of the second runs and two of the first, go; a stop at any moment is held in memory, every writing call's
   stop through the command (`firstRun.test.ts`, `secondRun.test.ts`). The disk's own renames, copies and SQLite's real
   files are held unstopped by V12 and V14; a power cut's durability (`fsync`'s order) a SIGKILL never reached, as the
   OS keeps a killed process's writes. Done when's "power cuts on the real binary and disk" is met by this amendment, not
   by kills; step 3 is the removal.
   **Amended, A16, 2026-12-16** (devalbo, asked where the fix goes: "Fix in 022a (Recommended)"): **`init`'s repo naming
   under its lock.** Files together showed V9 failing once in `pnpm check` (2 of 48 under load): `init` wrote `repoNamed`
   after letting the lock go, and took none when it found the store set up, so two `init`s at once could each find no name
   and each write one. A design flaw, not a timer, so to devalbo, as this Design says. Now the set-up and the name are
   written under one hold (`namedUnderLock`), the write given the hold (`WriteArgs.held`, so the JSON store's write never
   takes the lock again); V9 prints each side's words in a failure. 0 of 48 after.
   **Amended, A17, 2026-12-16** (devalbo, of `@ALL-11` failing once in the Evolu set under the check's load: "assuming 3 is
   detectable, that's the right way to do it"; then "Refuse, with a code", and "Yes, test-only wait"): **an Evolu store
   refuses to be read when its relay is reached but silent.** An Evolu store waited up to 5 s for its relay's sync, then
   read on silently, so under load a command acted without another author's facts (`SLICE_NOT_FOUND`). Now `waitFor`
   says whether it timed out; the opening sync timing out refuses `RELAY_SLOW`, naming the relay and the wait, nothing
   written (`storeAccess`, `facts copy`, and `facts import` and `migrate` under their locks, `slowRefused`); an unreachable
   relay goes on as before, and the syncs after a write and at close as before. Tests set `TEST_DALBO_SYNC_WAIT_MS`
   (`realDalbo.ts`, 30 s), read under `TEST_DALBO_STORE_DIR` alone, like `TEST_DALBO_NOW`.
   **Taken back at the landing** (cl-rp1 msg 97): Evolu says `Syncing` while a connection is still being made, so a
   relay never reached (packets dropped, a stale address) was refused too. Now only a relay whose connection is `Open`
   at the wait's end is refused; one still `Connecting` goes on, as an unreachable one does.
6. **Not here:** the secret tests, test values from parts, the push scan and the property pattern, slice-022c's; a
   performance test against a store the size of the shared one (item 104's, from an export); item 118's facts and view.

## Implementation steps

0. `main` merged in; a file at its limit split first.
1. Design 1: the measuring helper in `dalbo-vitest-preset`; the steps timed three ways; the record.
2. Design 2, in memory: the provider, every stop's unit test, the table by N, the calls counted; the flag on the unit run.
3. Design 2, on the disk: the three file-appearing kills; `killedAfter` gone.
4. Design 3: every kind's `fileParallelism`, the reasons read and mended; a flake fixed or, when deep, to devalbo; the list;
   A13, every test's temp folder through one helper, removed, the lint holding it.
5. Design 4's timings files; the integration time before and after; the docs and the record; `pnpm check --force`; the
   hand-off.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package, and the `sizes` and `limits` tasks.

### 2. The scenarios

None added or changed: nothing dalbo does or prints changes. Every scenario passes as before, run with the files
together where a kind can (Design 4).

## Timings

Design 1's are the slice's own. `pnpm check --force` at each hand-off, the integration run's time and `storeRebuildHeld`'s
beside it, in the record.

## Verification record

| Check                                       | Commit                     | Run                                                                                                                                                                                                                                                                                                                                                                                             | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, the binary                               | `a24e7c0`                  | `storeRebuildHeld.test.ts` alone, twice, each spawn and the test's own steps timed by the stopwatch (`.check/numbers/timings/`)                                                                                                                                                                                                                                                                 | 49.7 s and 48.6 s, 14 tests (96 s at slice-012a's reconciliation was inside the whole run). Spawns 44.1 and 42.9 s of it, 124 a run, 300 to 400 ms each: `slices` 63 (20.6 s), `facts migrate` 47 (19.3 s), `init` 14 (4.2 s); a version-1 store made 14, about 85 ms each past its `init`. dalbo's own work is 12 to 20 ms a command (slice-012a's timings), so a spawn is nearly all Node's start and loading: an inference, until step 2's in-process timings. **The kills:** of nine timed stops, three reached their timer (300 ms twice, 600 ms once); six ended sooner than their timer (400, 600, 1200 twice, 1500, 2500 ms), so they stopped nothing and test a whole run |
| 2, in memory: the moves                     | `fdac97f`                  | `tests/unit/rebuild/moves.test.ts`, `rebuild.ts`'s moves on a `node:vfs` tree, stopped at each writing call (`StoppingProvider`); then with the moves' order broken by hand                                                                                                                                                                                                                     | SQLite 9 calls, Evolu 7, each outcome named: the old store until a file goes aside, partway while split (refused by `moving`), the new store once in; never old and new mixed, nothing lost, the next run finishing from each. Broken (the new store moved in before the old aside): both fail, the new store lost; put back, `src` clean. The unit run whole: 1385 and 1 expected fail, coverage 100% (5472/5472), no warning printed                                                                                                                                                                                                                                             |
| 1, in process: memory and disk; SQLite      | `b20d53e`                  | `tests/unit/rebuild/timings.test.ts`, 30 runs: `rebuild.ts`'s write, moves and removal on a `node:vfs` tree and on the real disk (64 KiB files, 32 KiB zips); SQLite opened, a table made, 100 rows written in a transaction, closed, in a temp file and in `:memory:` (cl-albo1 msg 402)                                                                                                       | medians: memory write 0.10, moves 0.62, remove 0.06 ms, 0.78 in all; disk 0.42, 1.43, 0.29 ms, 2.14 in all. **The disk's share is about 1.4 ms a rebuild,** against 300 to 400 ms a spawn: the binary's time is Node's start, as step 1 inferred, now measured. SQLite: a temp file 0.58 ms, `:memory:` 0.07 ms, about 0.5 ms saved an opening; worth it only to a test opening SQLite by the thousand. One machine, its page cache warm; a reading, not a check                                                                                                                                                                                                                   |
| 1, bytes left by the integration run        | `9c1989c`                  | the integration run whole, `TMPDIR` a fresh folder, then its contents measured (devalbo, through cl-albo1 msg 403: "less wear and tear on the drive")                                                                                                                                                                                                                                           | 112 tests; 189 temp folders, 2,282 files, 82.4 MB left: dalbo's SQLite files 116, 32.1 MB; Evolu's stores 102, 39.9 MB; zips 1.7 MB. Stores of SQLite's kind about 72 MB, some 88%. An estimate and a lower bound: what the tests deleted or overwrote isn't in it, nor the unit and scenario runs. **And nothing removes those folders:** `freshFolder` makes each under `tmpdir()` and no test deletes it, so each run leaves them                                                                                                                                                                                                                                               |
| 2, in memory: the command's second runs     | `7e8f746`                  | `tests/unit/rebuild/secondRun.test.ts`: `facts migrate --reviewed` for SQLite, then Evolu, on the fake with `rebuild.ts`, `writeConfig` and `importing` real on a `node:vfs` tree (`onTheTree.ts`; SQLite's own writing an uncounted marked file, `look` reading the tree), stopped at each of its 17 writing calls, run again, then once more                                                  | SQLite: at each of 17 stops the folder never holds old and new mixed, the old store is never lost, the next run finishes it, the one after finds it current. Evolu: the same at 14 of 17. **Finding F1:** stopped at calls 14 to 16, the removal of `dalbo-store-migrating/` once `old.zip` is gone and while `steps.json` (its `moving` still set) is left, the next `--reviewed` is refused `MIGRATE_NOT_STARTED` and the first run `STORE_PARTWAY`, each sending to the other, with `slices` refused too: a loop, every store new and in place. Held as it is in the test (`DEAD_END`), to show the fix; taken to cl-albo1 and devalbo, cl-rv1 msg 173                          |
| 2, in memory: the first run; F1 fixed (A14) | `f28a77f`; `3af65e2`       | `firstRun.test.ts`: `facts migrate`'s first run stopped at each of its 5 writing calls (the folder's `mkdir`, the four files' `open`s), then run again, then both second runs; `rebuild.ts`'s `remove`, `steps.json` first; the unit run whole                                                                                                                                                  | the first run: at each stop the stores are as they were (`slices` says `STORE_OLDER`, as before it), the run again writes the review whole, and the second runs finish. F1: Evolu 17 of 17 stops recover with the fix, stop 14 fails without it; unit 1391 passed and 1 expected fail, coverage 100%                                                                                                                                                                                                                                                                                                                                                                               |
| 3, the disk's kills removed (A15)           | `75982dd`                  | the watch tried first: `fs.watch` on the workspace, recursive, during SQLite's second run; then a kill at a named call in the binary (`node --import`, a preload); then `storeRebuildHeld.test.ts` without V15's kills, `rightOrRefused` and `lostFrom` removed as unused; it and `storeReviewHeld.test.ts` run                                                                                 | the run's file work under 30 ms, macOS's events in one batch about 20 ms after the process ended, so a watched kill lands after the run; the preload killed exactly after a named `mkdir` or `rename`, and the next `slices` refused `STORE_PARTWAY` (msg 178), not kept, by A15. After: 12 passed in 20.4 s, the rebuild file's 9 timed kills gone                                                                                                                                                                                                                                                                                                                                |
| 4, A13: temp folders                        | `e5f744d`                  | `tempFolder` in `dalbo-vitest-preset` (`tempFolders.ts`), removed at each file's end by `tempCleanup.ts`, every kind's setup file; every `mkdtemp` in `tests/` moved to it, and those that removed their own; the lint's `no-restricted-imports` on `mkdtemp` and `mkdtempSync`; every kind run with `TMPDIR` a fresh folder                                                                    | before (msg 172): the integration run alone left 189 folders, 82.4 MB. After: unit, integration, property and scenarios leave nothing of theirs (Node's `node-compile-cache` alone). Found on the way: the Evolu contract locks a folder read only, so the removal makes each folder writable first; a removal that fails fails its file, as it did here first                                                                                                                                                                                                                                                                                                                     |
| 4, Design 3: files together                 | `c930aa9`                  | `ownRunFor` without `fileParallelism: false`, so integration and property run their files together, as vitest does by default; the scenarios already did. The reasons read: temp folders each its own (`mkdtemp`, now `tempFolder`), the pending file beside each workspace's store, `TEST_DALBO_NOW` per spawn, the relay on a free port. Integration and property 3 runs each, scenarios once | integration 184 s alone, 36.4, 37.5 and 37.2 s together, 103 passed each time; property 27.2 s, then 21.1, 20.8 and 20.8 s, 46 passed; scenarios 108.3 s, 453 passed and 1 expected fail. No flake; item 88's two didn't show; no kind listed. Nothing left in `TMPDIR`                                                                                                                                                                                                                                                                                                                                                                                                            |
| 5, the hand-off                             | `515bb9e`                  | `main` merged (`5683c02`, slice-022b); `pnpm check --force`; `storeRebuildHeld.test.ts` alone; the timings files                                                                                                                                                                                                                                                                                | 22 tasks in 2 m 29 s: unit 1396 passed and 1 expected fail, coverage 100%; integration 103 (83.4 s under moon beside the other tasks, about 37 s alone); property 46; scenarios 465 passed and 1 expected fail; `sizes` 64 folders, none past but the 9 listed; `limits` 4 packages. `storeRebuildHeld` alone 12.7 s, from 49.7 and 48.6 s at step 1. Timings files: `.check/numbers/timings/storeRebuildHeld.test.ts.json` and `timings.test.ts.json`                                                                                                                                                                                                                             |
| round 1's findings; A16                     | `15c0b17`; `8eece3e`       | cl-vk7's three findings (every Evolu stop held whole; a failed folder kept listed to retry, the preset's run in a fresh `TMPDIR`; `TEMP_CLEANUP`'s doc); then `pnpm check --force`, which failed V9 once; the race reproduced, 8 pairs at once, 6 rounds; the fix; again                                                                                                                        | the preset's run leaves nothing; V9 before the fix 2 of 48 bad, each the second `init` finding the store set up and naming the repo again; after, 0 of 48                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| round 2's findings                          | `636bb05`                  | cl-vk7's 4 and 5: a unit test, a set-up store with the lock held, refused `STORE_LOCKED` and naming nothing, seen failing with `init.ts` as at `15c0b17`; the catalog's `init` row on `records` saying `STORE_LOCKED`                                                                                                                                                                           | the test passes with A16 and fails without; the row says it, uncommitted, for devalbo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| A17: a slow relay refused                   | `18e5d53`                  | the check at `eefa159` failed `@ALL-11` once (Evolu set, `SLICE_NOT_FOUND`, 5188 ms); alone 6 of 6 passed; the wait read; then `RELAY_SLOW` and the test wait; a silent TCP server as the relay in `evoluStore.test.ts`; the refusals by a fake whose opening rejects; the unit suite with coverage                                                                                             | the failure was the 5 s sync wait passing under load, read on silently. After: a silent relay refused at 300 ms; `slices` and `facts copy` refused `RELAY_SLOW`; unit 1403 passed and 1 expected fail, coverage 100%                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| A17 taken back: reached means open          | the commit after `0f541dd` | cl-rp1's smell (msg 97); `@evolu/common` 8.30.0's `relaySyncStateToStatus` read; the refusal only with the transport's connection `Open`; a relay that opens the WebSocket and says nothing (`node:http`'s upgrade), and one whose connection hangs (`node:net`), each against the fix and against A17 as it was                                                                                | Evolu's `Pending` route is `Syncing` for `Connecting` and `Open` alike. The silent open relay refused at 300 ms both ways; the hanging one goes on with the fix and is refused without it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## What went differently from the plan, and why

- **`node:vfs` at Node 26.14.0, two limits found at step 2:** `writeFile` with a bare `Uint8Array` throws inside the
  mount (`data.copy is not a function`), a `Buffer` or a string doesn't; the tests give the rebuild its zips as Buffers
  (`Buffer` is a `Uint8Array`), so `src/` is unchanged. And `@types/node` 26.6.11 doesn't declare `mount`, `unmount`,
  `mountPoint` or the provider's calls; `tests/unit/rebuild/vfs.d.ts` declares the few used, no cast.
- **The stops through the command, beside the moves' table:** step 2 drove `facts migrate`'s own runs on the tree
  (`onTheTree.ts`: the fake's ports, with `rebuild.ts`, `writeConfig` and `importing` real), not `rebuild.ts` alone, so each
  stop's outcome is the command's: the first run's 5 calls, each second run's 17. SQLite's own writing stands as an
  uncounted marked file. "Never lost" held for the old store alone, the new made again from `new.zip` (cl-albo1 msg 405).
- **F1, a loop found by the test, fixed here (A14):** a stop in the removal of `dalbo-store-migrating/` left `--reviewed`
  and the first run each sending to the other. `src/` changed for it alone, devalbo's interview, the plan's head line
  "`src/` is unchanged" left as written.
- **Design 2's real-disk layer dropped by measurement (A15):** a watch for a file appearing reached the test about 20 ms
  after SQLite's second run had ended, its file work under 30 ms, so every watched kill would land after the run; a kill at
  a named call worked, but devalbo chose none: "yeah, i don't think we need disk kills at all". The timed kills had
  proved nothing on this machine: six of nine stopped nothing at step 1.
- **The bytes, and the temp folders (A13):** devalbo's `:memory:` question (cl-albo1 msgs 402, 403) had a count taken at
  step 1, which found that no test removed its temp folders; A13 took that in at step 4. The Evolu contract's read-only
  folder failed the first removal, so the helper makes each folder writable first.
- **`main` merged in before the hand-off,** slice-022b having landed: one conflict (`node.test.ts`'s imports), and one
  old name in this slice's own code, `onTheTree.ts`'s `json`, now `JSONL_FS` (`515bb9e`).
- **The scenarios already ran their files together;** only integration and property were held to one at a time.

## Closeout

## Retro

## Review

The design: cl-rp1's rounds 1 to 3 (msgs 90, 92, 93), in `reviews/design/by-cl-rp1.md`; cl-rv1's and cl-vk7's contract
points (msgs 162 to 164, 148); devalbo's interviews. The build: cl-vk7's review at its head, here when it's written.

## The story so far

- **2026-12-15:** Added by devalbo, slice-022 (`Beru0KT9`), from item 120, "right after 12a"; items 121 and 122 joined to
  it the same day. Assigned to cl-rv1, cl-vk7 reviewing (`IDGSQEK4`). Drafted by cl-albo1 from the three items.
- **2026-12-15:** devalbo's interview: two subslices, this the tests'; a kind listed if it can't run together; no RAM
  disk; the push scan at the candidate's end, kept short.
- **Next:** cl-rp1's design review, with cl-rv1 and cl-vk7 on its contracts; approved; started from `main`.
- **2026-12-15:** cl-rv1's four contract points (msg 162) taken in: the helpers' homes, the port read rather than assumed,
  item 124's values in the Done when, the ports' seam read at step 2.
- **2026-12-15:** cl-rp1's design review (msg 90, not approved yet, 1 to 4) and cl-rv1's and cl-vk7's contract points
  (msgs 163, 148), taken in as A0 to A8; devalbo: the refactor in this slice, the scrubber the one judge.
- **2026-12-15:** **Approved** by cl-rp1, round 2 (msg 92). devalbo's interview on it: two landings, this the rebuild's
  and first ("Rebuild first"), slice-022c the secrets; A0 by `node:vfs`, not a port, `Files` the JSON store's alone; a
  deep flake back to devalbo ("Back to you").
- **2026-12-15:** A0 approved by cl-rp1, round 3, once 10 and 11 were in (msg 93); cl-rv1's probe (msg 164); A9 to A12;
  the template's headings (cl-vk7 msg 149).
- **2026-12-16:** **Folded** by cl-albo1 at devalbo's review ("let's review it", then "yes, fold it"): the amendments A0 to A12
  written into the Goal, the Done when and Designs 1 to 6, each with its source, the stale lines gone (the `Files` port's
  fake, "no library", `maxWorkers` as the switch, a broken sentence of mine in the parallel bullet, the secrets' parts in
  the Goal); the meaning unchanged.
- **2026-12-16:** **Approved** by devalbo: "i approve". Next: cl-rp1's one look that the folded text says what round 3
  approved; cl-rv1 gives devalbo the start block for its own worktree, from `main`.
- **2026-12-16:** cl-rp1's round 4 (msg 94): the fold holds; its round 1's "`FolderPorts` is used by nothing" corrected,
  `rebuild.ts` being the port's Node side; Design 2's fallback and Design 5's retro question restated, the build unchanged.
- **2026-12-16:** **Started** by devalbo, `start-rv1-2` (`sliceStartedOnBranch` `bdlNUYnC`), on `slice-022a-rebuild-test` from
  `main` at `fc30e9d`; the plan committed at `659d100`. **Step 0:** `main` is the branch's base, nothing to merge; no file
  this slice touches near 300 lines (`storeRebuildHeld.test.ts` 169, `rebuild.ts` 121, `preset.ts` 104), `tests/unit` at 8.
- **2026-12-16:** devalbo set it `building` (`set-rv1-1`). **Step 1** (`91b2b9d` to `de3fd1e`, `b20d53e`, `4d36d19`): the
  measuring helper; the binary's time is its spawns, 124 a run at 300 to 400 ms; six of nine timed kills stopped nothing;
  in process, the disk about 1.4 ms of a rebuild, `:memory:` about 0.5 ms an SQLite opening; the integration run leaves
  82 MB, its folders never removed (msgs 171, 172).
- **2026-12-16:** **Step 2** (`fdac97f` to `f28a77f`): the moves' table in memory; `facts migrate`'s runs on the tree,
  every writing call stopped; F1 found, devalbo's interview, fixed here (A14, `3af65e2`).
- **2026-12-16:** **Step 3** (`75982dd`): the watch measured too late on macOS; devalbo: no disk kills (A15); the timed
  kills gone.
- **2026-12-16:** **Step 4** (`e5f744d`, `c930aa9`): A13, every test's temp folder through `tempFolder`, the lint holding
  it, a whole run leaving nothing; integration and property files together, 184 s to about 37 s, no flake in three runs.
- **2026-12-16:** **Step 5:** `main` merged (slice-022b landed, `5683c02`); the docs (the preset's README here; the
  concepts and the style guide on `records`, uncommitted, for devalbo); `pnpm check --force` passed at `515bb9e`. Handed to
  cl-vk7 for review (cl-rv1 msg 181).
- **Next:** cl-vk7's review at the head.
