# slice-003a4: dalbo check, and each check kept as a run

Branch `slice-003a4-dalbo-check`. Decided by devalbo.

Affects: `packages/dalbo`: two commands and a setting; `packages/vitest-preset`: the program dalbo starts; the root's `package.json`; `docs/dalbo/features/`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the eleventh version, by cl-albo1. Each check's result is kept for good in a log of its own, by their word on seeing the tenth. cl-ops1 said yes to the ninth, and cl-vk7, who builds it, sent it back for two things in the contract, both put right as cl-vk7 worded them. The eighth was approved by devalbo at 14:07 that day, "yes"; what's added since is each check's own result (Design 13), and nothing else. Read against `main` at `cf563f06`, which has slice-045d's built dalbo. What changed since the approved one: where the setting is, and how this slice is checked till it has landed (Designs 1 and 7). cl-vk7, who builds it, and cl-ops1 agreed to the sixth but for where the setting was, which this mends. The fifth was approved by devalbo the same day, "yes": each run is kept in a log on this computer, and there's no migration. The fourth, with rows and a migration of eight fields, was approved the same day and then held, as devalbo groups what needs a migration. The third was agreed by all four readers. It takes the place of the one approved on 2026-12-14. Its definition of done is agreed.

## Why this slice

A check's result is in whoever's terminal ran it. A hand-off says "`pnpm check` passes" in words, and nobody can ask dalbo what was run on a commit, by whom, or how it ended.

## Interview

- devalbo, 2026-12-26: "and should there be a dalbo string in there somehwere?"; "so these frameworks should map to the check commands/arguments"; "at least 1 and 3"; then "yes" to `--before` and `--reviewing`, `--all` gone; and "yes" to what done means.
- devalbo, 2026-12-13: "if i build a web dashboard at some point, i want to be able to show where progress is without having to process a report every time".
- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

- devalbo, 2026-12-28, to cl-ops1: "anything that requires migrations, i'd rather hold those off and group them up"; then, asked whether to cut this in two: "dalbo check could add its info to a log file and that could be salvaged/included in migration on a best effort basis".

## Goal

```text
$ pnpm dalbo check --before review
$ pnpm dalbo runs
RUN       WHO      BEFORE     COMMIT    BEGAN          HOW IT ENDED
8Qm2…     cl-vk7   review     93f24a25  12-28 02:14    passed, 11 m
f0Wd…     cl-rp1   review     797d5ffc  12-28 01:58    failed: static: naked-types
Lx7c…     cl-rv1   main       4ec1b54a  12-28 01:40    never ended
```

## Done when

- [x] **`dalbo check --before review` runs what `pnpm check` runs,** and so for each step: `next-edit`, `review`, `main`, `next-day`. _Shown by:_ `steps.test.ts`, each step's command and its list of checks; `checksProgram.test.ts`, each run by the real program; and the root's `check`, `check:all` and `daily`, held to it by DEVCHECK-03. `pnpm quick` is its own script till slice-047e.
- [x] **`dalbo runs` has the run as it ends,** with its commit, who, how it ended, and what failed. _Shown by:_ `runs.feature`'s first scenario, and RUNS-08.
- [x] **One killed partway shows as never ended,** and never as passed. _Shown by:_ `runs.feature`, "Killed partway, dalbo with it: never ended, and never passed"; and a computer started again since, in `endFound.test.ts`.
- [x] **Each check's own result is kept for good,** to be looked back over, and a run that's stopped still says which had passed. _Added 2026-12-28, by devalbo's word._ _Shown by:_ `runs.feature`, after its report is gone; `check.feature`, "Stopped partway"; `checksStopped.test.ts`, by the real program, the daily among them.
- [x] **`--reviewing` narrows it, says what it left out, and is never shown as the step's pass.** _Shown by:_ `check.feature`, "Only what a review is of"; and `runsIn.test.ts`, one in part.
- [x] **dalbo never changes the answer:** the exit code is the checks' own, and a log that can't be written costs the record and nothing else. No store is opened. _Shown by:_ `check.feature`, a store of no use, its lock held, none there, and each log that can't be written.
- [x] The docs in the same commits. _Shown by:_ the README, `packages/dalbo`'s and `packages/vitest-preset`'s, and AGENTS.md, on the branch; `commands.md`, `concepts.md`, `data/runs.md` and `processes/merging.md` on `records`.

**What isn't part of it:** where the logs' copies are kept, as a setting (backlog item 360: devalbo, 2026-12-28: "this location might need to become part of the workspace config so it can be backed up "differently" than decision logs"); runs as rows in the store, with the group of migrations ([one-migration](../one-migration/idea.md)); checks in another project (item 287); one package or folder (slice-047e); choosing by risk.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer who writes its scenarios.

### The design

Contract: [dalboCheck.contract.ts](dalboCheck.contract.ts).

1. **dalbo doesn't know our checks; it starts the repo's program for them,** named in the root's `package.json`, `"dalbo": { "checksBy": ["node", …] }`. Here it's `packages/vitest-preset/bin/checks.ts`, which starts today's four, unchanged. So another repo gives a program of its own, whatever runs its tasks, and there's one list of checks, slice-047a's. In place of `dalbo/checks.json`. **It's the program of the worktree the command is typed in, over that worktree's files,** though the dalbo that starts it may be from anywhere: its path is from that worktree's root (cl-rv1/849). **The setting is beside the program it names, in the same commit,** and not in the shared `config.json`: there, a dalbo from before this refuses the whole file, so once it was written nobody could go back to an older build, or poll from an older worktree's source (cl-ops1/1120#1, cl-vk7/739#1). So no store, and no store's config, is read to start a check.
2. **The two talk by a file of JSON lines,** its path given to the program: what it's about to run and what it leaves out; each stage begun and ended; the end. What the program prints goes to the terminal as it is. **Its exit code is the answer,** and never its words. One that says it passed and exits 1 has failed, and dalbo says they differ. **Exit 0 alone isn't a pass:** there's one `begins`, first, with a check at least; every check it named is in a stage that began; every stage that began ended, and passed; and one `ended`, last. Anything less is `disagrees`, a stage that passed with a check in `failed` among them (cl-vk7/711#6).
3. **What's kept is a log,** `check-runs.log.jsonl`, in the store's folder and outside git: a line as a run begins, one for each stage begun and ended, and one as it ends. **Each line has what its row will have,** so the lines can be read into the store once there are rows for them. Lines are only added, each in one write, so two runs at once don't mix. **A stage is slice-047b's, `static` or `tests`,** and not each check. Which checks failed is on the last line, and all the rest in the run's report.
   - **The first is written as soon as the program's first line is read,** since what's left out is the program's to say. The program doesn't wait for it, so a check may have begun (cl-rv1/859#5). **The commit, the files not committed and the time are looked at before the program is started,** held, and written with it (cl-vk7/714). One that ends without a word has its start written as it ends, `leftOut` null: `disagrees` where it exits 0, and else `failed`, with no stage.
   - **One log for this computer:** every worktree's dalbo has the one store folder, so each clanker sees the others' runs. A run on another computer isn't in it.
   - **How busy the computer was as it began, and its cores** (devalbo, 2026-12-28, "yes"), so a slow run can be told from a busy computer.
   - **Read into the store with the group's migration, as well as it can be:** a line that can't be read, or a run with no beginning, is passed over and counted, and the log is kept beside its backup. A run may have another id there, as a row's is made from the whole row.
   - **The command that was started and the folder it was typed in** (devalbo, 2026-12-28: "should the checks also include start command and working directory?"), so a run can be done again as it was. The line has the worktree's name and the computer. The command is each word dalbo started, the setting's among them, which another day's config may not have. The folder is from the worktree's root, by `INIT_CWD` where pnpm started it, since pnpm runs a script from the root, and `.` where that's outside the worktree, as by `pnpm --dir`; and so is any path in the command: these will be rows, which go into git, and a person's own folders don't. **The worktree's whole path is in the run's report,** on this computer alone.
   - **A run is its commit's pass only where every file was committed as it began,** and neither the commit nor a file had moved by its end; and it's a whole step, none left out, **the step that's asked for:** a hand-off asks for `review`'s, so a `next-edit` that passed isn't one (cl-rp1/791#3) (cl-ops1, cl-rp1, cl-vk7 and cl-rv1, each). Git is asked at both. Any other is shown as `passed, files not committed`, or `passed in part`. `runs --commit` shows them so, and a hand-off can't rest on one.
   - **One that may take passes from the cache says so,** in `cache`, by the program's word: `none`, `allowed`, or `not-for-this-step`, as `--before main --cached` is. The last is no commit's pass (cl-vk7/711#5). So dalbo needn't know which steps ask for a fresh run.
   - **Where nobody looked at its end, it's `not-known`,** still going or never ended, and no commit's pass (cl-rv1/853#1).
4. **No store is opened, so none can hold it up.** Where the log can't be written, or nobody's name is known, dalbo says `not recorded`, and why, and the checks run. A run whose start wasn't recorded has nothing recorded. **The report is written first, with how it ended and whether anything moved,** so where the end couldn't be, `runs` takes both from there, and says `end not recorded`.
5. **Never ended** is a run that began, with no line for its end. The shared record of this computer knows whether its process is there still, so `runs` says `running` there and `never ended` where it's gone; on another computer it says `no end recorded`.
6. **`--before` and `--reviewing` are slice-047a's words,** enums both. Left out, `--before next-edit`. With `--reviewing` the run is `partial`, in the log and on the screen, and names each check it left out.
7. **`pnpm check`, `check:all`, `quick` and `daily` are `dalbo check --before` each step.** `pnpm check:direct` starts the program with no dalbo: for when dalbo itself is what's broken. **Which dalbo runs them is the launcher's to say** (slice-045d): the built one for whoever it's switched on for, and else the worktree's own source. So till slice-045e a branch that breaks dalbo is checked by `check:direct`; after it, by either. `pnpm quick` goes with the rest, since a log costs a poll nothing. **How many rows a day of them would be** is said at the hand-off, for the group.
   - **Till this has landed, whoever the built dalbo is on for checks it by `check:direct`,** its branch and its candidate: that dalbo is `main`'s, and has no `check` yet. The same for a later branch that changes what the two say to each other, and after going back to a build from before this.
   - **Every refusal of `dalbo check` names `check:direct`,** so whoever is refused can still run the checks.
   - **The shared record of runs is as it is today:** `checks.ts` starts the four through `checkRun.ts`, so a run has its row there, named `check`, `check:all`, `quick` or `daily`, by dalbo and by `check:direct` alike. "Never ended" is told by it.
   - **`next-day` runs what `pnpm daily` runs today,** the ordinary tests among it (devalbo, 2026-12-28: "property tests should stay in the daily, and i think, at least for now, we should keep doing the "ordinary tests" in the daily, too (i'm contradicting what i told another clanker a little bit ago)").
8. **What slice-047e needs is in the contract now** (cl-rv1/849): the program says, in answer to `--offers`, its checks and its places too, and a run may have no step.
9. **It has no longest time,** by slice-033d's list, or it would leave a trouble report each run.
10. **`--stop-at-first-failure` and `--cached` go through as they are.**
11. **The report** is a file beside the stores, a folder a run, for thirty days: moon's own, for when something's to be looked into. What the program printed isn't kept: backlog item 376 (devalbo, 2026-12-28: "option b"). Neither log is cut: a run is under two thousand characters.
12. **`dalbo runs [<run>] [--commit <hash>] [--agent <who>]`,** newest first, twenty; one, with its stages, the command that was started, the worktree and the folder. Each says whose it is (cl-rp1/789#3). By the logs alone, but for an end that wasn't recorded. It says how many lines it couldn't read, where there are any. No `--watch`: slice-046a's.

13. **Each check's own result is kept, a check in a package at a time** (devalbo, 2026-12-28, to cl-ops1: "if we're breaking things down into verifiable checks, can we describe a landing as a series of check assertions that needs to be tracked, not as a single run that has to be done?"; then, asked whether each check's result goes in slice-003a4: "yes, have albo1 do that"). As a stage ends, stopped or not, the program tells how each of its checks ended: passed, failed or `not-known`; whether it was run or taken from the cache; how long it took, and how much of that was waiting for workers; and a mark of the files it's said to read.
    - **It's in a log of its own, `check-results.log.jsonl`,** beside the log of runs, a check a line, and `dalbo runs <run>` shows them. **It's never cut,** and each line has what its row will have (devalbo, 2026-12-28: "where do run results go? they should be recorded in some type of store"; "for historical analysis"). So it can be asked, over any time, how long a check takes and waits, how often it fails, how much comes from the cache, and which gave two answers over the same files, by its mark. Read into the store with the group's migration, as the other is.
    - **Two logs, so the list of runs is read fast:** this one has some hundred lines a run. **The daily copies each day's lines of both into `historic/check-runs/<date>/`** on `records`, which its backup commits: the logs are outside git, on one computer, and nothing backs them up else. No line has a person's own folder. How much a day of them comes to is said at the hand-off, before the first is committed.
    - **Where it can't be written,** the run is recorded all the same, and dalbo says its checks' results weren't.
    - **From moon's own report,** which has a hash for each task, whether it was cached or run. dalbo knows it as a mark, the program's own word: the same mark is the same check over the same files.
    - **A run that's stopped says what had passed.** moon writes a report as it's stopped too, but puts what was still going down as failed, so those are `not-known`, but one that has an exit code of its own and ended before the stop came, which is `failed`. Tried by cl-vk7 on moon 2.6.10: all that had passed was told, in each of three stops. The run is still no pass of its step. One that's killed outright tells nothing of the stage it was in.
    - **Where a pass came from the cache,** `dalbo runs <run>` names the run that really ran it: the last with the same mark that wasn't from the cache (cl-ops1/1137#1). A check run again by itself is another run, and both show.
    - **The waiting is from this computer's shared record,** which has both moments of each suite. Without it, a suite's time is mostly how busy the computer was: 9 of one's 10 minutes, on 2026-12-28 (cl-vk7/743#2).
    - **What a landing makes of it isn't decided here:** that's slice-003e's, [its idea](../slice-003e/idea.md). The seeds and the load of property and stress checks are slice-003d's. So nothing in this slice counts a cached pass for more than it counts today.

**What's no longer here,** of the design of 2026-12-14: `checks.json` and its seven checks, the failing case each ships with, `dalbo init` writing them, `--quick` by moon's affected projects, `outcome`. They're built otherwise, or item 287's.

### What it changes, and what that reaches

- **Adds:** `dalbo check`, `dalbo runs`, `checksBy` in the root's `package.json`, `checks.ts`, `pnpm check:direct`. **Reworks:** four of the root's scripts. **Takes out:** nothing that's run.
- **Reaches:** every hand-off and landing, which rest on `pnpm check`: cl-ops1's steps first. The landing's record can name a run.
- **No migration, and no change to any store.**
- **After:** slice-045d. **Before:** slice-047e, which adds `--in`.
- **The guide's pages, and their words:** `commands.md`, both as built; `concepts.md`, "Check run": "kept by dalbo as it's run; one with no end never passed". `dailies.md`, by cl-ops1: "The day's lines of dalbo's two logs of checks, copied into `historic/check-runs/<date>/`." `building.md`: "A hand-off names its run, from `dalbo runs --commit`." `AGENTS.md`, where it says who runs a write, by cl-ops1: "`dalbo check` is run by whoever wants the checks: the run it keeps is theirs."

## Implementation steps

1. `checks.ts` and the file it writes, over the four there are.
2. `dalbo check`, and the log.
3. `dalbo runs`; the scripts; the docs.

## Validation

- **Scenarios,** on a made-up program that says what it's told to: passed; failed at each stage; killed between two; one that says it passed and exits 1; one that writes nothing; one that ran no check; a stage that failed, and one that never ended, in a run that says it passed; a check named and never run; narrowed; each step's word; no `checksBy`; a word it doesn't offer; each refusal naming `check:direct`; a line it doesn't know.
- **What's a commit's pass:** a file changed between the program's start and its first line, a `next-edit` run asked for as `review`'s, a file changed before, one changed as it runs, another commit by its end, one git doesn't know, one that never ended, `main`'s from the cache, one whose end wasn't recorded and a file moved: each shown, and none the commit's. Git is given.
- **Two worktrees whose programs differ,** one dalbo: each runs its own. **By the built dalbo, and by a worktree's source:** the same.
- **The log:** not there yet; can't be written at the start, and at the end alone; a line cut short in the middle of it; an end with no beginning; two runs written at once; and no name given: the checks' own exit each time, and what's said. The store locked, older, newer or not set up changes nothing of the checks; with none set up there's no log, and it says `not recorded`.
- **The log of results:** can't be written, a line cut short, and two runs at once; a run whose report is gone after thirty days still shows each of its checks.
- **Each check's result:** passed, failed and from the cache; a run stopped in its second stage, whose passed ones are told and whose others are `not-known`; one killed outright; a stage that passed with a check told as failed, as `not-known`, or not told at all, each of which `disagrees`; a suite that waited for workers; and the same check over the same files in two worktrees, with the one mark.
- **`pnpm check` before and after:** the same tasks by name, as slice-047a's test has it. **And `pnpm daily`.**
- **The command and the folder:** typed at the root and in a folder of a package; the same run in two worktrees has the same command; no line has the worktree's whole path, and the report has it.
- **Two at once** in two worktrees: two runs, neither's stages in the other.
- `pnpm check`, by `check:direct` too.

## Timings

What it adds to `pnpm quick`, from start to end: over a second is too slow.

**As built, by hand on 2026-12-28, with nothing changed:** `pnpm quick` alone 0.55 seconds, by `dalbo check` about 1.7. So it adds over a second, and it's too slow for that step by this plan's own measure. Nobody waits for it yet: `pnpm quick` is its own script till slice-047e, which has to bring it under before it's switched.

## Verification record

| Step                                                                                             | Commit                                                | Verified by                                        | Came back                                                                                     |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| all                                                                                              | `978a49438204f37d84be6e9a09993247d1658696`            | cl-vk7: `pnpm check:direct --before review`, whole | passed                                                                                        |
| `check`, by planted faults                                                                       | `7ec12d1c37a4619f7491c40df1873fc292c984c4` and before | cl-rp1, 866: 26 faults                             | nothing left of the code                                                                      |
| `runs`, by planted faults                                                                        | `7ec12d1c37a4619f7491c40df1873fc292c984c4`            | cl-rp1, 878: 27 faults                             | 26 caught, ten of them by scenarios added for them; the last changes nothing that's seen      |
| what a run stands on, and the daily's runs, by planted faults                                    | `978a49438204f37d84be6e9a09993247d1658696`            | cl-vk7: 13 faults                                  | seven caught, and six of the daily's not: no test had a daily that failed. The code was right |
| the same six                                                                                     | `1bb8560f75adb7f53f50f91faf80924225f5af48`            | cl-vk7                                             | all caught, by `dailyFails.test.ts` and `checksStopped.test.ts`                               |
| cl-rp1/880's three, and the offers, with `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d` in | `4c4cfab39cc55d50a2d2ab5207edfabbc2a4e125`            | cl-vk7: `pnpm check:direct --before review`, whole | passed                                                                                        |

## What went differently from the plan, and why

- **`src/commands/check/` needed room.** That folder is past its limit and may only shrink, so `sliceStarting.ts` went into `starting/`, and one of its tests into `slices/`. Nothing in them changed but their imports.
- **The contract's word is a pattern given to each schema that has it,** and not a schema of its own, which the lint counts. It takes and refuses the same.
- **A run with no end in the log is `no-end-recorded` by the log alone.** `runs` makes that `running` or `never-ended` by this computer's record, or the report's own end, once it has looked there.
- **The run's report has the id of dalbo's process** (cl-albo1/2111, answering how Design 5 tells a run that's going from one that never ended). It's in `start.json` alone, never in the log or the store. A run whose process is gone, or that began before this computer was last started, is `never-ended`; the rest are `running`, with the time since they began.
- **`--before` and the other options' words are the catalog's data,** in `catalog/commands/checkOptions.ts`, since `catalog/` is full; the test that finds a word spelled anywhere else knows that file as data.
- **`pnpm quick` stays its own script** till slice-047e (devalbo, 2026-12-28: "change 2 - ok"), so three of the four are `dalbo check`.
- **A word typed after `pnpm check` no longer goes on to moon,** as `--force` did: `dalbo check` takes its own options alone. `check:all` runs everything afresh.
- **A run with nothing to run is `nothing-changed`,** told with the commit it's the same as, and `runs` names the pass it stands on (devalbo, 2026-12-28, "yes"). So quick tells its own beginning and end, and `checks.ts` the others'.
- **The daily, told to stop, stops all of moon, begins no more, and tells what had passed.** It ended with nothing told before.
- **`checks.ts` puts its worktree's own `node_modules/.bin` first,** since dalbo may be started with no pnpm, or by another worktree's.
- **`dalbo runs` shows each run's id whole, and `--commit` takes a full hash.** It has two refusals of its own, `RUN_NOT_FOUND` and `RUNS_UNREADABLE`.
- **What `dalbo runs` reads is in `runsListed.contract.ts`,** the last part of the contract, split off at 298 lines; nothing in it changed.
- **The daily's own failures had no test,** from slice-031e on: that a kind that fails fails the day, that the others are run all the same and afresh, and that a report that was lost isn't taken from the run before. They have now, by the real program.
- **`recorded.ts` went into `running/`, and `runsIn.ts` into `listing/`,** for room.
- **A run's report has moon's own reports and not what was printed** (devalbo, 2026-12-28, "option b", by cl-rp1's ask 53). The program puts them beside the file it tells in, `moon-<what for>.json`, one for each time it ran moon, so dalbo still knows nothing of moon. The printed words are a backlog item.
- **An older dalbo passes over what it doesn't know in the program's offers** (devalbo, 2026-12-28, "yes", by cl-albo1's ask 233), where the contract refused it. What it knows is held as strictly as before.
- **A `DALBO_CHECK_FOR` that's blank is taken as unset** (cl-rp1/880). It stopped every command, since each reads it as it starts.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-13 to 14:** designed and approved, before there was a list of checks.
- **2026-12-26:** what done means, agreed; `--before` and `--reviewing`.
- **2026-12-28:** designed again, much smaller.
- **2026-12-28, the second version:** when a run is its commit's pass, and when passed is passed; five fields. The first is `reviews/design/plan-new-first-05a34bb4.md`.
- **2026-12-28, the third version:** a run nobody saw end can't say its files stood still; the cache is a field, and the first row is written once what's left out is known; six fields. The second is `reviews/design/plan-new-second-32429f97.md`.
- **2026-12-28:** all four agree; when git is asked, and whose step a pass is, said.
- **2026-12-28, the fourth version:** shown to devalbo, who asked for the start command and the working directory. The third is `reviews/design/plan-new-third-51e5cb2e.md`.
- **2026-12-28:** approved by devalbo, the migration with it, and handed to cl-ops1's build queue.
- **2026-12-28, the fifth version:** held with its migration, for devalbo's grouping; then devalbo's log file in place of rows, so there's none. `dalbo runs` reads it, so nothing is lost by it on one computer. The fourth is `reviews/design/plan-new-fourth-approved.md`.
- **2026-12-28:** approved by devalbo, and given back to cl-ops1's build queue.
- **2026-12-28:** the load and the cores added to the log's first line, by devalbo's yes (ask 189), before its build.
- **2026-12-28, the sixth version:** read against slice-045d as it landed: the setting has a section of `config.json`; its own branch and candidate are checked by `check:direct`; the landing's order. The fifth is `reviews/design/plan-new-fifth-approved.md`.
- **2026-12-28, the seventh version:** cl-vk7 agreed to the sixth (739), and cl-ops1 sent it back for one thing (1120), mended by putting the setting in `package.json`, which neither has read yet; the daily as devalbo has it (cl-ops1/1119). The sixth is `reviews/design/plan-new-sixth-808c5db4.md`.
- **2026-12-28, the eighth version:** the daily is left as it is, by devalbo's word on seeing the seventh.
- **2026-12-28:** approved by devalbo, "yes", the setting's place gone through first.
- **2026-12-28, the ninth version:** each check's own result, Design 13, by devalbo's word to cl-ops1 after the approval (cl-ops1/1127, 1128). The eighth is `reviews/design/plan-new-eighth-approved-78c2fe69.md`.
- **2026-12-28, the tenth version:** cl-vk7/743 and cl-ops1/1137 taken.
- **2026-12-28, the eleventh version:** each check's result kept for good, in a log and not in the report, by devalbo's word.
- **2026-12-28:** approved by devalbo: "yes, and this location might need to become part of the workspace config so it can be backed up "differently" than decision logs". The setting is a backlog item of its own.
- **2026-12-28, step 2 begun before step 1,** since slice-057c moves the files that step 1 changes: how a run came out, a log's runs, and which is a commit's pass, each with its tests. `main` at `8b206508` is in.
- **2026-12-28:** built, before slice-002e1 (devalbo: "ok to bump up 3a4"), and reviewed by cl-rp1, whose three finds are mended.
- **Next:** cl-rp1 looks at the mends alone, and then its landing.
