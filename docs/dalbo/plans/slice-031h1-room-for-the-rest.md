# slice-031h1: the heaviest suites leave room for the rest

Branch `slice-031h1-room-for-the-rest`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`; `packages/vitest-preset`; `~/.dalbo/machine/shared.sqlite`, a table more; the README, `AGENTS.md`

**State: approved** by devalbo, 2026-12-26 (UTC): "yes", after a walk-through, to the plan at blob `5087e74e43f6d2b68365ae962266eff772b14961` and `heaviest.contract.ts` at `827424be059b6fbbeaaed597c9d771af8fdee21d`. By cl-albo1, up to date with `main` at `2a13ca37cbfe963a7d1241dbfb4cca05f543b585`, slice-031h2 landed; its contract passes the contract check there. An earlier version was approved on 2026-12-24, before slice-031h2 was put ahead of it. A subslice of slice-031h (`3QEUvW44`).

## Why this slice

In slice-031h's run of three checks at once, two scenario suites held 10 of the 13 workers, in two worktrees. 3 stood free for many minutes, and every other suite waited for 4. `brands`, with a second or two of tests, waited 13 minutes (cl-rv1/562). Nothing failed: the small suites' answers came late.

## Interview

- devalbo, 2026-12-24, to cl-rv1, told that small suites waited behind the scenarios (and that these held all 13 workers, which cl-rv1 put right after: it was 10): "those little suites led me to some of the reserved/light check only workers/locks in bfg monorepo so that they couldn't get long-term starved".
- devalbo, then: "yes, we had decided it was ok to cap workers for the heavier loads to keep the lighter loads able to move... also, different stages had different worker caps/thresholds".
- **What bfg has, by reading at `7ce6e0de0`:** both are there. `AGENTS.md` has "Light checks, which wait on no one" (2026-11-03): one package's compiler, the formatter, one test file, outside every lock. slice-256 (2026-11-24) capped by lane, "Full 8, each --quick 3", of 14 cores; its pool took that place on 2026-12-02.

## Goal

a short or middling suite starts within minutes, whatever the heaviest are doing.

## Done when

- [ ] **The heaviest suites hold 9 of 13 between them at the most,** all worktrees together, and never more where two start at once.
- [ ] **A new worktree knows a suite's usual time** from any other worktree's last whole run that passed.
- [ ] **A short suite with a time kept never waits for one of the heaviest,** in a worktree that has never run it. It may wait for other short ones.
- [ ] **A heaviest suite that waits holds no short one back,** and with one run left open a middling suite still starts beside the scenarios.
- [ ] **slice-031h2's thousands of made-up orders pass with this rule in,** the heaviest never over what they may have among what's looked at in each step.
- [ ] **An older format's dalbo and this one share the record:** slice-031h2's test over the formats, with this one's.
- [ ] **What's cached doesn't change:** the same files give the same moon hash.
- [ ] **slice-031h2's three mends are in** (cl-vk7/580): a change that meets another process recovering SQLite's log waits, where today it throws; a run ends well with a row there, from another run, that can't be read; and the README's two terminal lines work with nobody having the record open.
- [ ] The docs in the same commits: the README and `AGENTS.md`'s "Running things"; on `records`, `test-design.md`.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Two causes, and each needs its own cure.** By a rough model of the rules as built, [cap-model.py](cap-model.py), in minutes, the middle and the worst. Its suites' times are set so that it gives what was measured (cl-rp1/561#1): 460 s for one check alone, and 934, 1,240 and 1,358 s for the three.

   | Rule                                   | One check alone | Three at once | A small suite waits | A middling one waits |
   | -------------------------------------- | --------------- | ------------- | ------------------- | -------------------- |
   | no times kept, no cap (a new worktree) | 9, 18           | 19, 27        | 5, 19               | 6, 17                |
   | times kept, no cap                     | 7, 7            | 18, 21        | 0, 0                | 12, 21               |
   | the same, a middling least of 3        | 7, 7            | 18, 21        | 0, 0                | 12, 21               |
   | times kept, 10 at the most             | 9, 9            | 24, 27        | 0, 0                | 10, 27               |
   | the same, a middling least of 3        | 8, 9            | 17, 26        | 0, 0                | 1, 6                 |
   | **times kept, 9 at the most**          | **9, 10**       | **18, 27**    | **0, 0**            | **1, 5**             |
   | times kept, 8 at the most              | 11, 11          | 21, 31        | 0, 0                | 1, 3                 |

   **It leaves out what a crowded machine costs,** as slice-031h's did, so it's for choosing between rules.

2. **The cap is said as what's kept free, 4,** and not as 9, since computers differ in size. **Under 4 it does nothing:** a middling suite waits for 4, so with 3 free it waits as long as with none. That's the 10 row, and it's what happened in the run.
3. **It's a limit more in the one decision, `WorkersFor`,** over what's in the record. No folder of slots, and nothing else to take or give back: a suite's row says its usual time, so everyone who decides knows which are the heaviest and what they have.
4. **The heaviest are those of 200 seconds of tests or more,** and `pnpm stress` always (cl-ops1/627#1): beside a candidate's scenarios on 9 it would else take exactly the 4 kept free. Today that's the scenarios, 2,306 s and up, and `dalbo`'s integration tests, 361 to 442 s. The next down is `store-tests`' integration tests, 83 to 89 s. A line near a suite's own time would cap it one day and not the next (cl-rv1/564#1), so the README says to set it well clear of any, with the times it was set by.
   - **It's the computer's setting now, and not each project's,** as the approved version had it: whoever decides has to know which of another project's suites are the heaviest too, and each has to come to the same answer.
   - **With no setting it's 200, and 4 kept,** in every dalbo's own code, so neither ever changes there.
5. **Three rules meet the queue,** which slice-031h2 has and the approved version hadn't:
   - **One ahead is counted only against workers it could be given** (cl-ops1/602). A heaviest suite that waits can't have the 4 kept free, so it doesn't hold a short one back from them.
   - **A least nobody typed is never more than what's kept free, less the runs left open** (cl-rp1/584#1), for a suite that isn't one of the heaviest. Scenarios on 9 and one watching leave 3, and a middling suite starts on those.
     - **What's kept free is what's really left,** the limit less what the heaviest may have, and not the setting (cl-ops1/714#1): with a limit of 6 it's 2, and a middling suite starts on 2.
     - **On a limit of 5 it's 1,** so a long suite can start on one there and keep it (cl-vk7/519#1). None of ours is that small; the README says so.
     - **Where that's none, nothing is cut** (cl-ops1/714#2, cl-rp1/615#2), or a long suite would start on one worker and keep it.
     - **It's the suite's own least that's cut, once its patience is over** (cl-rp1/615#1). Till then it waits for its most, as slice-031h2 has it.
   - **A number typed for a heaviest suite that's over 9 is refused,** saying what's kept and by which setting.
   - **Modelled,** [turns-model.py](turns-model.py): 2,192 made-up orders, with patience, runs left open, typed numbers, two projects with limits of their own, and computers of 2 to 13 workers. None over the limit, none over the heaviest's, none over a project's, and no suite stuck. It leaves out suites killed, and what a crowded computer costs. **It doesn't show a short suite waiting less in the ordinary run of things:** with the rules or without, about 30 steps in the middle, 19 in 20 under 150. They're for the one that would wait on a whole check, and that's to be timed on the real thing.
6. **Usual times are kept once for the computer,** in a table of the record, `usual_times`, a row each workspace, package and kind: the last whole run that passed. It's format 2, a table more, which an older dalbo doesn't look at. Two worktrees whose suites differ share a row, so a wrong guess costs one slow run. Only a suite never run on this computer counts as long. The files each worktree keeps today aren't carried over: the first run of each makes its row. **So the cap begins with a suite's second whole run on a computer,** and the README says so (cl-rv1/697#1). It's written as a passed run ends, and dropped where the record is busy (cl-rp1/615#3).
7. **It costs a check by itself about 3 minutes, 7 to 10,** by the model, as a suite keeps what it starts with and can't take the free 4 later. **A landing's `check:all` may cost more, and that isn't modelled:** nearly all of it is scenarios, 12 m 28 s for slice-023a, and with 9 workers for 13 it could take about 18. So its candidate is checked as any is, and passes or fails by that; **then `pnpm check:all` is run once more, and that one is timed,** since the first has no time kept for the scenarios and so no cap on them, and would say the cap costs nothing (cl-rv1/697#1). It's one whole check more, for this slice alone. It's timed on a quiet computer, straight after slice-031h2's on the same (cl-ops1/714), today's having gone from 11 m 19 s to 15 m 27 s by what ran beside them; over 3 minutes longer, and Design 8 is asked of devalbo again.
8. **One number for every kind of run.** bfg's lanes differ, 8 and 3. Here `pnpm quick` seldom runs a heaviest suite, so a cap for it would hold nothing. A candidate could be let have all 13, and finish sooner when it's alone; then everyone else's middling suites wait for it, as now. All four clankers said no.
9. **A worktree without this slice isn't held to it,** till it takes `main`: it's never over the whole limit, and its heaviest may take the 4. So cl-ops1 says so in the landing's message, as for slice-031h2.
10. **Where a workspace has a limit of its own, its heaviest may hold all of that,** and its own middling suites wait, as now (cl-rp1/561#4). None sets it today. The README says it.
11. **First, three mends to slice-031h2's package,** found by cl-vk7 as they signed it, so the rule is built on the mended one (cl-rv1/699). None changes a contract:
    - **`isBusy` takes every kind of busy,** `(errcode & 255) === 5`, 261 among them.
    - **`endedOf` asks for the one run's rows in its SQL.** Today it reads every suite that ever ended, so each run's end gets slower, and one old row that can't be read would fail them all.
    - **The README's two terminal lines lose `-readonly`,** which fails when nobody has the record open.
12. **The contract:** [heaviest.contract.ts](heaviest.contract.ts), over slice-031h2's two.

### What it changes, and what that reaches

- **Changes:** in `packages/shared-dalbo-folder`, the decision, the settings, the record's format and two calls more; in `packages/vitest-preset`, `usualTime.ts` loses the file it keeps, and it asks and tells the package.
- **Reaches:** every package's tests, by how many run at once, and never by what they hold.

## Implementation steps

1. The three mends, Design 11.
2. The table, its format, and the two calls.
3. The rule in `WorkersFor`, with the two settings.
4. The preset asks and tells the package; its own file of usual times goes, and the reading of it. How many files a config runs, what a suite asks for, and adding up a report's times stay the preset's, in `usualTime.ts`.
5. The docs.

## Validation

slice-031h2's cases again with this rule, and its own: two heaviest suites that start together have 9 between them; a middling one starts while they run; a limit of 8, of 6 and of 2; a time kept by one worktree and read by another; stress beside the scenarios; one ahead that can't have what's kept; one run left open. cl-rp1 writes them, the earlier 6, 7, 13 and 15 written again among them. Then `pnpm check`, and `pnpm check:all` twice, on its candidate: the first to pass, the second timed beside slice-031h2's.

## Timings

None asked for. What each landing's check takes is kept already.

## Verification record

| Step                                        | Commit     | Verified by                                                                              | Came back                                                                                  |
| ------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1                                           | `34d43658` | cl-rv1, the builder: with the next                                                       | its tests first ran with steps 2 and 3                                                     |
| 2 and 3                                     | `59e93f3a` | cl-rv1: the package's units, whole; its integration, whole, then the two files put right | 288 passed, 100%; 45 of 47 passed, then those two files' 17                                |
| 4                                           | `b353e5ea` | cl-rv1: the preset's units, whole                                                        | 660 passed, 100%                                                                           |
| `main` at `d2df25e0`, slice-047f, merged in | `56063fd2` | cl-rv1: `pnpm quick --base main`                                                         | nothing failed: 5,467 unit tests at 100%, 33 scenarios, and the 3 integration files edited |

**Where each of cl-rp1's 30 cases is held** (`slices/slice-031h/031h1/reviews/main/by-cl-rp1.md` on `records`). Files are in `packages/shared-dalbo-folder/tests/`, but where it says the preset's.

| Case                   | Held by                                                                                                                                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1                      | `unit/cases/heaviest.test.ts`, and at every step of the made-up orders, `unit/cases/orders.test.ts`                                                                                                                                                           |
| 2, 6                   | `unit/cases/heaviestWaiting.test.ts`: the second waits, and starts on 9 once the first ends or is killed; which counts it waits at, `heaviest.test.ts`                                                                                                        |
| 3, 4, 8, 9             | `unit/cases/heaviest.test.ts`                                                                                                                                                                                                                                 |
| 5                      | `heaviestWaiting.test.ts`, by the computer's settings; the file read, `unit/node/settings.test.ts`                                                                                                                                                            |
| 7                      | `heaviestWaiting.test.ts`                                                                                                                                                                                                                                     |
| 10, 13                 | `integration/cases/usualTimes.test.ts`, two real worktrees' suites; a busy record, `unit/open/usualTimes.test.ts`                                                                                                                                             |
| 11                     | `unit/node/usualTimes.test.ts`                                                                                                                                                                                                                                |
| 12                     | the preset's `tests/unit/pool/withWorkers.test.ts` and `usualTime.test.ts`; the row written over, `unit/node/usualTimes.test.ts`                                                                                                                              |
| 14                     | by hand: no moon input names `~/.dalbo`; the hashes of two runs, with a time kept between them, are in the hand-off's message                                                                                                                                 |
| 15                     | `unit/node/usualTimes.test.ts`, the older one's own statements; and by hand, `main`'s dalbo run on this computer's record once it was format 2. That the two are never over 13: the older one's rule is slice-031h2's, and what this one does beside it is 23 |
| 16 to 18, 20, 22 to 24 | `unit/cases/heaviest.test.ts`                                                                                                                                                                                                                                 |
| 19                     | `heaviest.test.ts`, and on a clock, `heaviestWaiting.test.ts`                                                                                                                                                                                                 |
| 21                     | `heaviest.test.ts`; its words, `heaviestWaiting.test.ts`                                                                                                                                                                                                      |
| 25                     | `unit/cases/orders.test.ts`, with suites killed; `unit/decide/orders.test.ts`, without the heaviest                                                                                                                                                           |
| 26                     | `orders.test.ts`: the heaviest not summed, and known by the asker's setting; `heaviest.test.ts`: one ahead counted in full, and the cut left out                                                                                                              |
| 27                     | `unit/node/recovering.test.ts`: 5, 261 and 517 wait, and 11 is thrown                                                                                                                                                                                         |
| 28                     | `unit/node/record.test.ts`, both halves                                                                                                                                                                                                                       |
| 29                     | `integration/cases/readme.test.ts`                                                                                                                                                                                                                            |
| 30                     | `heaviestWaiting.test.ts`                                                                                                                                                                                                                                     |

## What went differently from the plan, and why

- **Three shapes in the contract have names in the build,** `WhichSuite`, `LeastFrom` and `AskingWithHeaviest` with `LimitsWithHeaviest`, where the contract writes them in place: the smells check counts a shape written in place on a parameter. What they hold is the same.
- **An older record is brought to format 2 by the first change made to it,** and not as it's opened, so opening one waits for nobody. Till then a read says no usual time is kept.
- **This computer's own record is at format 2 already,** since this slice's suites ran on it before the landing. It's still open to a dalbo of format 1.
- **What a typed number is said to hold back** is measured against what's kept free, as slice-031h2's comment foresaw, and no more against what the others there need.
- **Tests taken out, and why,** the seven that `pnpm quick` names beside `main` at `d2df25e0`:
  - "refuses a dalbo of format 1": this dalbo is of format 2, so it's "refuses a dalbo of format 2" now, the same test.
  - The preset's "is none where what's kept can't be read": the file it read is gone. A row that can't be read is `unit/node/usualTimes.test.ts`'.
  - The preset's "is its files' times summed", "stays as it was where the report is of a run before, or of no files" and "stays as it was where the run failed": the same reports, asked of `wholeRunIn`, which now gives none in place of leaving a file.
  - The preset's "is guided by the last whole run's time, whatever ran since" and "ends well with no report left, and keeps no time": split into what's asked by a time kept, what a part asks, who tells a time, and ending with no report.
- **Tests changed since the rule did:** an untyped least of 6, 7 or 12, in the decision's units and `openShared.test.ts`, is typed now, or it's cut to 4 and nothing waits. The made-up order's one that needs all 13 is typed too.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, and its rules tried in a model.
- **2026-12-24 (UTC), the second version:** the model held to what was measured, and why it's needed put right: 10 workers were held, and not 13 (cl-rp1/561, cl-rv1/562).
- **2026-12-24 (UTC), the third version:** agreed by cl-rp1 and cl-ops1, and by cl-rv1 with one number changed: the heaviest are from 200 s.
- **2026-12-24 (UTC):** cl-ops1 saw it on slice-031h's candidate: one check by itself had its scenarios take all 13 workers at the start, and ten other suites wait (cl-ops1/546). So it's needed with one check too. The two lists that hold its code put in.
- **2026-12-24 (UTC):** **approved by devalbo,** design and contract: "Approve (Recommended)". Asked first "this would be per clanker/worktree, right?": no, for the machine, every worktree's together. The README says so in its first line on it.
- **2026-12-24 (UTC), 14:31:** added to dalbo, slice-031h1 `3QEUvW44`.
- **2026-12-24 (UTC), not started:** devalbo reviewed it and put another first: "if not, we need to consolidate this shit first". That's slice-031h2, one package and one record for `~/.dalbo`, and this is built on it: the usual times are a table more in its record, and the room kept from the heaviest suites is a limit more in its `WorkersFor`. **With turns, one ahead in the queue is counted only against the workers it could be given:** a heaviest suite that waits can't have the 4 kept free, so it mustn't hold a short one back from them (cl-ops1/602). **`pnpm stress` counts as one of the heaviest** (cl-ops1/627#1): beside a candidate's scenarios on 9 it would else take exactly the 4 kept free. **And a least nobody typed, of a suite that isn't one of the heaviest, is never more than what's kept free less the runs left open** (cl-rp1/584#1): scenarios on 9 and one watching leave 3, and a middling suite takes those. Two orders for its cases. The two land one right after the other. **To be changed here once slice-031h2 is approved:** where the code and the contract go. **And one thing more:** its cost is modelled for `pnpm check` alone. A landing's `check:all` is nearly all scenarios, 12 m 28 s for slice-023a, and with 9 workers for 13 could take up to about 18. So its candidate's check is timed; if it's over 3 minutes longer, Design 7 is asked of devalbo again.
- **2026-12-24 (UTC), the fourth version,** slice-031h2 being approved and started: a limit in its decision in place of a folder of slots; the usual times a table in its record; which suites are the heaviest the computer's to say; and what the three rules do with a queue, modelled.
- **2026-12-24 (UTC), the fifth version:** cl-rp1's four that blocked (615) and cl-ops1's two that rode (714): when a least is cut, to what, and where it isn't; how the usual times are read and written; and a "Done when" that couldn't be true. Patience is in the model now.
- **2026-12-24 (UTC):** yes from all four, cl-rv1's (640) to the fourth version. What rode is in: the decision is told whether a suite is patient (cl-rp1/618#1).
- **2026-12-26 (UTC), the sixth version:** cl-rv1 read it against slice-031h2 as built (697): the timed check would have had no cap, so a second is timed; and the contract's import is from where those three are now.
- **2026-12-26 (UTC), agreed:** cl-ops1 (755) and cl-rv1 (699), at plan blob `6edd50bd` and contract `827424be`; cl-vk7's three mends put in as its first step.
- **2026-12-26 (UTC), approved by devalbo:** "yes", told what the model says of each kind of suite, and that the timing decides if it was worth it. **What its second whole check is held to:** slice-031h2's, 17 m 12 s on a quiet computer (cl-ops1/761).
- **2026-12-26 (UTC), built** by cl-rv1: the three mends, then the rule, then the preset, with `main` and slice-047f merged in.
- **Next:** cl-rp1's review; then its candidate, checked twice (Design 7).
