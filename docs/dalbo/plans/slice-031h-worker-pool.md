# slice-031h: checks share the machine's cores, as bfg-mono-repo's do

Branch `slice-031h-worker-pool`. Decided by devalbo.

Affects: `packages/vitest-preset/src/pool/` (new), `src/inTests/` (three files moved), `src/index.ts`; `check-workers.json` at the root; `~/.dalbo/`, a folder new on the machine; the limits of the tests that start a program

**State: drafted, the eighth version,** 2026-12-24 (UTC) by cl-albo1, from backlog item 169 and cl-ops1's msg 446, with what cl-ops1/451 and 462, cl-vk7/463 and 464, and cl-rp1/520 and 529 found. A yes from cl-ops1; cl-rp1's last two are in as it asked. For devalbo's yes. Part of slice-031. It waits for nothing, and goes first. It replaces slice-038d, which was never added.

## Why this slice

On 2026-12-24 four of five whole checks failed on tests' time limits alone, the machine's load at up to 300 on 14 cores. Each suite sizes itself as if it had the machine to itself, and several run at once, in several worktrees.

## Interview

- devalbo, 2026-12-24, to cl-ops1: "take a look at how bfg throttles itself"; "send this info to albo1 and we'll have it investigate".
- devalbo, the same day, shown slice-038d beside bfg's way: "i'd rather try a slice to integrate the bfg way and not just up the numbers like 38d".
- devalbo, 2026-12-24, relayed by cl-rp1: "clankers have to accept they can't have perfectly clean runs and build in fault tolerance". So the pool shares, and refuses nobody.
- devalbo, 2026-12-24, to cl-ops1, told that one check by itself may take 13 minutes in place of 12: "i'm ok with giving up some speed to increase overall reliability... we can still review tests and check processes for ways to make them perform better".
- devalbo, 2026-12-24, asked to approve the fourth version: "31h should be related to machine configuration and have a workspace config for worker count thresholds".
- devalbo, the same day: "also, a max number of "allowed" cores for dalbo, too, so that even if i have 14 cores, i can give dalbo an upper limit anyway"; then "this would be in the shared dalbo config... and maybe workspaces can have upper bounds, too, in case there are multiple dalbos going"; and of its name, "how about maxCoresAllowed instead of mostCores".

## Goal

several checks at once, in any worktrees, use most of the machine and never many times it, and no good test fails for it.

## Done when

- [x] **Every Vitest run of ours claims its workers from one pool** for the whole machine, 13 here, and gives them back as it ends, passed, failed or killed.
      Shown: no slot left after the three at once, nor after two suites in two worktrees, never over 13 between them; after a whole run that
      failed, and after a check stopped partway, the next had all it wanted.
- [x] **No long suite runs on fewer than 4,** and each suite says what it got, of how many. Shown: in the three at once, each long suite, and each
      with no usual time yet, had 4 to 13; the three with 1 were known to be short.
- [x] **Three checks at once pass, once:** two `pnpm check` and one `pnpm check:all`, in three worktrees with nothing cached. A failure
      on a time limit is counted apart from any other. **No other timing is taken** (devalbo, 2026-12-24). Shown: all three passed, 48 tasks each, no failure of any kind.
- [x] **What's cached doesn't change:** the same files give the same moon hash, whatever the pool gave. Shown: the two `pnpm check` of the three
      had the same 48 hashes, their suites given different numbers of workers.
- [x] **A test that starts a program has a minute at least,** and a file that starts one with less fails a test. No longer limit there is comes down.
      Shown: `warned.test.ts`, new from slice-040, was refused so, eight tests, till it was given the minute.
- [x] **The pool's own faults fail no suite.** Shown: with a home that can't be written, `brands`' tests pass and say there's no pool.
- [ ] The docs in the same commits: the README and `AGENTS.md`'s "Running things"; on `records`, `test-design.md` and the check estimates. Open: `test-design.md`'s words are cl-albo1's, held till
      this lands. The rest is done.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff. **bfg has three things, and this is the first:** the turns and the load gate are a slice after it, below.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's `workerPool.ts`, `poolFiles.ts` and `usualTime.ts` as they are at `7ce6e0de0`, with their tests. The review reads the fittings from there. bfg's `keeper.ts` stays behind: it's for a check that keeps slots between its tasks, and nothing here would call it.
2. **How it works, bfg's own:** a worker is a small file, made only where none is, naming the process that has it. A suite asks for a share by how long it usually takes, read from its last report, and keeps what it gets to its end. A short one never waits.
3. **A long suite waits for 4 workers at least, however long. This is ours, and not bfg's,** whose longest suite is 8 minutes on one worker. Our scenarios are an hour or two, and by bfg's rule could start with one and keep it. As bfg's, it waits for its whole share a tenth of its usual time at most; then it takes what's free, once that's 4. Each slot comes back when its process ends.
   - **In a pool, or a workspace's limit, smaller than 4 it waits for the whole of that** (cl-ops1/471).
   - **A suite with no report yet counts as long** (cl-rp1/529), as every suite is in a new worktree. A short one waits for 4 there, once.
   - **A suite that has waited a minute says so,** and each minute after: how many it waits for, and each task that holds slots, so a run that hangs is found.
4. **Why 4, and 13 of the 14 cores,** and not bfg's 80%, 11: by a rough model of the rules on our suites' times, [pool-model.py](pool-model.py), in minutes, where the scenarios are 7,800 s of tests:

   | Rule                                    | One check alone | Three at once, middle | Three, worst |
   | --------------------------------------- | --------------- | --------------------- | ------------ |
   | no pool, as today                       | 12              | 34                    | 35           |
   | bfg's as it is, 11 workers              | 17              | 39                    | 152          |
   | half the pool at most, 45 s of wait, 11 | 23              | 67                    | 152          |
   | 4 at least, 11 workers                  | 15              | 40                    | 54           |
   | **4 at least, 13 workers**              | **13**          | **31**                | **50**       |

   **The model leaves out what a crowded machine costs, which is what fails our tests,** so it's for choosing between rules, and not for what to expect. **The pool doesn't make checks faster:** it keeps tests inside their limits. The build measures 4 and 13, and may set others.

5. **Two homes for the settings, by whose they are:**

   | Whose           | File                                            | What it sets                                                                                                                                                                                                                  |
   | --------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | the machine's   | `~/.dalbo/settings.json`; 95 where there's none | `coresPercent`: the pool's size, from the cores the machine has; `maxCoresAllowed`, left out at first: an upper limit whatever that comes to                                                                                  |
   | the workspace's | `check-workers.json`, at the root, always there | `longFromSeconds`, 120: from when a suite is long; `leastForLong`, 4: the fewest workers it starts with; `maxWorkersAllowed`, left out at first: the most of the pool this workspace holds at once; and `workspace`, its name |
   - **The pool is the smaller of the two:** with 14 cores, 95 and `maxCoresAllowed` 8, it's 8. With 95 alone, 13. **It limits test workers, which are most of the load, and not everything:** `tsc`, `oxlint` and a short suite's one worker come on top (Design 8). A change counts from the next suite to start.
   - **A workspace is a project, all its worktrees together,** by the name in its file. With `maxWorkersAllowed` 8 here, all of dalbo-mono-repo's checks hold 8 at most between them, and 5 of the 13 are left for another project's. **It's held by the pool's own way of claiming:** a folder of slots for each workspace that sets one, a slot taken there first and then in the machine's, so two suites that start together never pass it. A short suite still gets its one worker.
   - **What a limit costs:** a workspace that sets one is held to it with nobody else on the machine, too. So it's left out here till another project's checks share the pool.
   - **Another repo on this machine has thresholds of its own, and one pool.** On another machine, this repo's thresholds are the same and the pool is that machine's.
   - **The workspace's isn't in `config.json`,** slice-043's file: that's on `records`, in another worktree, and tests run with no dalbo and no `records` there. So it goes with the code, and a change to it is reviewed with it. `dalbo config` showing it too is backlog item 276.
   - **No setting for a suite's most:** in the model, half the pool made one check alone nearly twice as long. It's a line more if a real need comes.

6. **Tried here in scratch,** `main` at `b13771a6`, with bfg's rule: three packages' unit tests at once shared a pool of 4, and gave every worker back; the same through moon.
7. **Fitted to dalbo:**
   - **Found by a folder every project on the machine shares, `~/.dalbo/machine/`** (devalbo, 2026-12-24: "across multiple projects, we might need a shared .dalbo folder for different projects/dalbo for some of these shared locks/resource counts"), and not by the environment: moon has no place to hand a pool to each task. A suite run by hand is in it too. **Only dalbo-mono-repo uses it for now** (devalbo, the same day, to cl-rp1: "if we keep existing single project focus, things shouldn't get much worse"): sharing it with another repo isn't built or tested here.
     - **All that's in it is short-lived,** and can be deleted at any time. The machine's settings are beside it, `~/.dalbo/settings.json`.
     - **The pool's folder has a number, `workers-1`:** a claim of another shape gets another.
   - **Claimed round `settingsOf`, and not in it,** as bfg has it: in `index.ts`, and in the scenarios' and stress's configs, which call `settingsOf` themselves. Only a process about to run tests claims, once. `pnpm tests:list`, knip, our unit tests of the preset, and a Vitest that a test starts claim nothing, and don't wait. **Nor does a Vitest left watching,** as `pnpm test` in a terminal is: it would hold its workers till somebody closed it, and every long suite would wait (cl-rp1/529).
   - **A task is named by its folder, its package and its kind,** since moon runs ours without pnpm's variables.
   - **A claim made before the machine last started is free,** as its process number may be another program's by now.
   - **Where the folder can't be made or written, there's no pool:** a line says so, and Vitest's own number of workers is used. A settings file that's wrong does fail the run, naming its whole path.
   - **The settings are in no task's inputs, on purpose,** and it's said where they're read: how many workers a suite had changes how long it takes, and not what it shows.
8. **What the pool doesn't hold:** `tsc`, `oxlint` and the other short tasks; and one worker for each short suite even where the pool is empty. If three checks at once still crowd the machine, moon's own limit on tasks at once is tried next, one setting. A scenario's worker waits for the dalbo it starts, so the two are about one busy core.
9. **Limits:** 15 s for a test. **60 s is the least for one that starts a program, and each longer limit there is stays:** `rebuildKeepsFacts` has 10 minutes and took 103 s, and `commandsRecorded` 3 minutes. `parityLooks.test.ts` and `store-tests`' `allThree.test.ts` have 15 s today and start programs or stores. `pendingKept.test.ts` takes 45 to 50 s in a check that passes, so it gets 3 minutes. **A scenario's step has 60 s, and ADD-05 has gone past it twice:** it stays, and step 5 shows whether the pool is its cure. The tests slices 023a and 023e add, which start `oxlint` and `linkinator`, get the minute too, by whoever merges second.
10. **The contract:** [workerPool.contract.ts](workerPool.contract.ts).
11. **It isn't a sure cure.** bfg's list of suspected flakes has 11 rows with a time-out from 2026-12-03 to 12-07, after its pool was planned on 12-02; from 10-25 to 11-24, before it, 57.

**After it, a slice of its own: the turns and the load gate.** One whole check and two ordinary ones at a time, the rest in line; and a heavy one waits while the load is over 50. bfg's is about 2,900 lines, for turbo and its own commands. It's designed once this one's numbers are in, since they say how much of it is needed.

**Not here:** property tests out of `pnpm check`, cl-ops1's msg 430. It's backlog item 272, for devalbo to say once this is in.

### What it changes, and what that reaches

- **Changes:** `vitest-preset` (`src/pool`, `src/inTests`, `src/index.ts`), `dalbo`'s scenarios' and stress's configs, and the limits in a few tests of `dalbo` and `store-tests`.
- **Reaches:** every package's tests, by how many run at once, and never by what they hold.
- **Crosses:** slice-040, whose `planted.ts` imports `src/tempFolders.ts`: one line, for whichever lands second.

## Implementation steps

1. **Room for `pool/`:** `tempFolders.ts`, `tempCleanup.ts` and `seeded.ts` into `src/inTests/`, in a commit of its own, as `vitest-preset/src/` is at its 12 entries.
2. bfg's three files and their tests, as they are; then fitted, with the claim round `settingsOf`, the two settings files, and the line each suite says.
3. **Taken out by devalbo, 2026-12-24:** one check by itself, with the pool and without.
4. The limits, and the test that holds them.
5. The three checks at once, one time.

## Validation

bfg's tests of the pool, on a pool in a throwaway folder; the pool's size by its share, by `maxCoresAllowed`, and with a `maxCoresAllowed` above the share; a workspace's `maxWorkersAllowed` reached by one suite and by two that start together, with another workspace's still claiming; two suites that want the same slot, and a killed one's slot taken. Then "Done when"'s three checks at once, `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

None asked for since devalbo's amendment of 2026-12-24.

**What was taken before it, one check by itself:** `pnpm check --force` at `01e585c4a94caafd2c450a47d3f74d16fe064bad`, 2026-12-24 from 05:54 UTC, one run each, one
after the other. Both passed, 46 tasks, none from the cache, 3% apart. **Neither is to be relied on, as the machine wasn't quiet, and they aren't taken again.** cl-vk7 ran unit
tests, typechecks and part of two whole checks between 05:55 and 06:06 UTC (cl-vk7/479), in both runs, how much in each isn't known. A
suite's usual time is worked out another way since, too (cl-rp1/542).

|                                                 | Without the pool | With it, 13 workers |
| ----------------------------------------------- | ---------------- | ------------------- |
| The whole check                                 | 447 s            | 460 s               |
| Load over a minute, mean and highest            | 105, 222         | 50, 143             |
| Every test file's time, summed                  | 6,340 s          | 4,066 s             |
| `dalbo`'s integration tests, first to last file | 138 s            | 45 s                |
| Its property tests                              | 125 s            | 22 s                |
| Its unit tests                                  | 78 s             | 25 s                |
| Its scenarios                                   | 431 s            | 337 s               |

The load is the mean of the one-minute load, read about each 13 s. The load before the first was
47, left from earlier work, and 27 before the second. A suite's row leaves out its wait for workers. Without the pool is
`DALBO_RUN_HAS_WORKERS="1 0"`, which has every run take itself for one inside another. Every task that says its hash had the same one both times.

## Verification record

| Step | Commit                                     | Verified by         | Came back                                                                                                               |
| ---- | ------------------------------------------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 3    | `01e585c4a94caafd2c450a47d3f74d16fe064bad` | cl-rv1, its builder | `pnpm check --force` passed with the pool and without: 460 s and 447 s, other checks beside both. The step is out since |
| 5    | `728336684b683f83c8aacca2bfed7d08b3895bcb` | cl-rv1, its builder | Three checks at once passed: `pnpm check:all` in 1,240 s, `pnpm check` in 934 s and 1,358 s                             |

## What went differently from the plan, and why

- **Two builders:** cl-ops1 to `de72ba31`, and cl-rv1 from there.
- **A suite is long from 30 seconds, and not 120.** The sum of its files' times leaves out what each takes to start: `dalbo`'s unit tests
  sum to 60 to 80 s, so at 120 they never waited, and once ran on 1 worker of 13 for 204 s. At 60 it turned on the run: 58.8 s once, 62.7 another.
- **No suite waits for more workers than it has files** (cl-vk7/472), and a run of part of a suite never waits, nor for more than 4.
- **A suite's usual time is kept in a file of its own, by whole runs alone** (cl-rp1/542): it was read from the last report, which a run of
  one file or by `-t` writes over, so the next whole run took itself for short and had 1 worker.
- **Three of cl-rp1/556's:** a whole run that failed keeps no time, as it may have ended at once; a run given `--maxWorkers=`, as
  `pnpm stress` is, claims no more than that; and a plain `vitest` with no terminal claims, as Vitest doesn't watch there.
- **The minute for a test that starts a program is held as the test runs,** and not by a test that reads the files: a setup file in every
  run refuses the program before it starts. It doesn't see one started in a hook, or by `exec` through `promisify`.
- **More tests had less than the minute than Design 9 names:** 26 files, about 220 tests, most in `integration`, `seams` and the stores'.
- **A suite with no report wants the whole pool,** and takes what's free once that's its least. bfg's wants half of what's free.
- **A fault of slice-039's is mended here:** `ExitCode` was defined twice, so no stress case loaded, on `main` too.

- **What the three at once showed, for a slice after this:** two scenario suites held 10 workers, and 3 were free for many minutes while
  every other suite waited for 4. The small ones waited too, `brands` 13 minutes, as new worktrees have no usual times. devalbo wants
  the heaviest suites held to fewer, so the lighter ones keep moving (cl-rv1/557).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, and the pool tried with moon.
- **2026-12-24 (UTC), the second version:** the pool is in `~/.dalbo/machine/`, for every project on the machine, at devalbo's word.
- **2026-12-24 (UTC), the third version:** a long suite starts with 4 at least; the claim is round `settingsOf`; the settings are out of the short-lived folder; a restart frees a claim; no longer limit comes down; one check alone is measured first.
- **2026-12-24 (UTC), the fourth version:** a suite with no report counts as long; one left watching claims nothing; a long wait is said; a pool smaller than 4.
- **2026-12-24 (UTC), the fifth version:** the pool's size is the machine's, and the thresholds are the workspace's, at devalbo's word.
- **2026-12-24 (UTC), the sixth version:** `maxCoresAllowed`, an upper limit on the pool, at devalbo's word.
- **2026-12-24 (UTC), the seventh version:** `maxWorkersAllowed`, an upper limit for a workspace, at devalbo's word; a claim names its workspace.
- **2026-12-24 (UTC), the eighth version:** the two limits are `maxCoresAllowed`, devalbo's name, and `maxWorkersAllowed`, to match.
- **2026-12-24 (UTC), an amendment of devalbo's:** one run of three checks at once, and no other timing ("i don't know that we need timings for 31h, do we?", then "yes - change slice-031h's plan to one run of three checks at once, with no other timings"; cl-albo1/1312).
- **Next:** read by cl-ops1, cl-rp1 and cl-vk7; devalbo's yes; added and started.
