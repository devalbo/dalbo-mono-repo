# slice-033d3: a trouble report says whether a command was at work or waiting

Branch `slice-033d3-why-it-was-slow`. Decided by devalbo.

Affects: `packages/dalbo/src/recording/trouble/`, its contract among it; `packages/facts/src/basics/lockTiming.ts`; `packages/store-json/src/pages/`; and whatever makes a `LockTiming`

**State: approved by devalbo,** 2026-12-30T22:15:32.953Z, "yes, send part 1 to ops1", as they read it in `reviews/approved/as-devalbo-read-it.md`; this is its part 1. By cl-albo1, read on slice-057i's head, `348b0cc38`. slice-033d3, `6fAxm4nN`, a subslice of slice-033d. For the open candidate, which doesn't wait for it.

## Why this slice

A poll at 2026-12-30T19:28Z held the pages' lock for 75.6 s, and 74 s of that are in no step of its report. So nobody can say whether dalbo was slow or was kept waiting, and nobody can choose what to mend. Backlog items 441, its first, and 444, its 1 to 3.

## Interview

- devalbo, 2026-12-30T19:32:11.346Z: "when we report/record the errors, maybe we should consider including extra metrics?"
- devalbo, 19:38:31.902Z, of what done means: "3 might require a fair amount of work and might need to be something passed in to command as a special type of logger... 4 seems like a script or set of commands that runs "when the error happens"...; other than that, seems like a decent starting definition of done".
- devalbo, 22:13:57.433Z: "plan that one and let's see about getting it in the current candidate".
- devalbo, 22:15:32.953Z: "yes, send part 1 to ops1".

## Goal

Somebody who reads a slow command's report knows whether to mend dalbo or to look at the computer.

## Done when

- [x] **A report says whether the command was at work or waiting:** the processor time it had, beside the time it took. _Shown by:_ `watch/worked.test.ts`, one that's busy, one kept waiting, one that waits for git and one for a lock; TROUBLE-23.
- [x] **It says what memory the command used at the most,** and how often it waited for memory to be read back from disk. _Shown by:_ `timings/watchedBy.test.ts` and `trouble/inWords.test.ts`.
- [x] **A long hold of the pages' lock says where it went:** read, looked up, made, written. _Shown by:_ `store-json`'s `pages/partsTimed.test.ts`, every file operation in one part; `timings/partsGoing.test.ts`, one that hasn't ended; TROUBLE-23.
- [x] **The line in the terminal says which it was,** at work or waiting, in a few plain words, which devalbo has seen before the hand-off. _Shown by:_ `trouble/reportLine.test.ts`, each of the four, and TROUBLE-23; devalbo, 2026-12-31T01:35:06.490Z, shown all four: "1 - ok" (cl-ops1/1696).
- [x] **A command that isn't in trouble does no more for it than read a clock or a counter.** _Shown by:_ `watch/worked.test.ts`, one that's well, which reads its counters twice and asks nothing else.
- [x] A report an older dalbo wrote is still read. _Shown by:_ `trouble/reportLine.test.ts` and `trouble/inWords.test.ts`, by a report with none of it.

**Not in it:** what else was running and whether the computer was swapping, which is slice-033d4; the same numbers for ordinary commands (item 444, 5); and making anything faster (item 441).

## Design and contracts

### The subslices

This is one. A builder who isn't slices 057n and 057o's, so that all three can go at once, and a reviewer who isn't the builder.

### What it rests on

Node 26.15.1.

| It relies on                                    | The source says                                                                                                                                                    | Where                                       | So                                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| the processor time a command had                | "returns the user and system CPU time usage of the current process"; "may end up being greater than actual elapsed time if multiple CPU cores are performing work" | `process.cpuUsage()`, `@types/node` 26.6.12 | git's own time isn't in it: Design 2                                                                             |
| the most memory it used, and its waits for disk | only tried, 2026-12-30: `maxRSS` and `majorPageFault` answer on this computer                                                                                      | `process.resourceUsage()`                   | a test that both are there, and are numbers                                                                      |
| not used: `process.memoryUsage()`               | "is the amount of space occupied in the main memory device"                                                                                                        | the same, of its `rss`                      | what's held at that moment, where `maxRSS` is the most there was; tried once, 2026-12-30, and the two were alike |

### The design

1. **Where a hold's time went is told by something handed in.** The JSON store is given `LockTiming` already, its clock and what times its locks. It's given a recorder of named times with it, that the pages' code puts round its four parts: a name from a closed list, and what's done in it. **It takes no words,** so nothing of a message can get into a report. What it times is in the hold's `steps`, as the rest are.
2. **At work or waiting is worked out from the processor time and the time taken.** What git did for the command isn't in the first, and the report has git's steps already: so time in them is never called dalbo's own waiting.
3. **The counters are read when a report is made,** and not before. The processor time is the whole process's, so it needs no first reading.
4. **What's new in a report is optional,** since an older dalbo's reports lack it, as `allowed` is.
5. **The builder's to decide:** where the recorder goes, the new fields' names, what counts as mostly waiting, and the terminal line's words, which devalbo sees before the hand-off. The contracts, `trouble.contract.ts` above all, are written first and named in the hand-off. One that has to mean something else than the lines above is a question for devalbo.

### What it changes, and what that reaches

- **Adds:** the recorder, and the report's new fields. **Reworks:** the report, its line in the terminal and its words; the pages' code, round its four parts. **Takes out:** nothing.
- **Crosses:** slice-057i, which changes `packages/store-json/src/pages/`, so this starts once that's in the candidate. slices 057n and 057o change other files of `facts`. slice-062h's `lockTiming.ts` is as it is on `main`.
- **The guide's pages, and their words:** wherever a trouble report is described, what it now says; found by a search for `trouble` over `docs/guide/`, in the same work.

## Implementation steps

1. The contracts.
2. The recorder, and the pages' four parts.
3. The counters, the report's words and the line.

## Validation

- **A command that's busy, one that's kept waiting, and one that waits for git:** each said as what it is. Unit tests, with a clock and counters handed in.
- **A long hold of the pages' lock whose four steps cover nearly all of it,** and one stopped partway, whose step says it hadn't ended.
- **A command that isn't in trouble asks and writes nothing new.**
- **An older report is read.**
- The hand-off's checks, by the guide's merging 1.

## Timings

None asked. What the report shows is shown, and is no limit.

## Verification record

| Step                                                                            | Commit                      | Verified by                                                       | Came back                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every static check                                                              | `abddb299`                  | cl-vk7, `static-checks.sh`                                        | 57 passed                                                                                                                                                                                                                                                              |
| What the change is likeliest to break                                           | `abddb299`                  | cl-vk7, `pnpm quick --base candidate/main/2026-12-30-1-attempt-1` | passed: 9168 unit tests and 36 scenarios                                                                                                                                                                                                                               |
| The tests of each package it changed                                            | `abddb299`                  | cl-vk7, `moon run` of each                                        | unit, with coverage at 100%: `facts` 275, `store-json` 503, `dalbo` 3363; `dalbo`'s property 102 and integration 351                                                                                                                                                   |
| The stores' joint tests                                                         | `abddb299`                  | cl-vk7, `store-tests:integration`                                 | 515 passed, 60 skipped                                                                                                                                                                                                                                                 |
| `trouble.feature` on every set of stores                                        | `abddb299`                  | cl-vk7, `DALBO_SCENARIOS=whole`                                   | 61 passed, 67 not meant for the set                                                                                                                                                                                                                                    |
| 28 planted faults, one at a time, in a throwaway copy                           | `b63a35e4`, then `abddb299` | cl-vk7                                                            | 21 caught at first; tests written for the other 7, and all 7 caught                                                                                                                                                                                                    |
| After the memory's sentence was reworded: all of the above again but the faults | `8c86e231`                  | cl-vk7, the same commands                                         | 57 static checks passed; the same counts of tests passed, coverage 100%; `quick` passed: 4804 unit tests and 36 scenarios; `trouble.feature` 61 passed, 67 not meant for the set; the old sentence put back fails 2 tests                                              |
| After cl-rp1's review: all of it again                                          | `f7300bbc`                  | cl-vk7, the same commands                                         | 57 static checks passed; unit, with coverage at 100%: `facts` 275, `store-json` 503, `dalbo` 3368; `dalbo`'s property 102 and integration 351; `store-tests` 515, 60 skipped; `quick` 5312 unit tests and 36 scenarios; `trouble.feature` 61, 67 not meant for the set |
| 31 planted faults on what the review changed                                    | `f7300bbc`                  | cl-vk7                                                            | 30 caught; a test written for the other, a block whose line ran git                                                                                                                                                                                                    |

## What went differently from the plan, and why

- **The processor time is read as each command begins too,** where Design 3 has it read only when a report is made. The lines of a `dalbo cmd` block share one process, so a busy line would make a waiting one after it look busy. It's still no more than reading a counter. Told to cl-albo1 (cl-vk7/1044), who agreed (cl-albo1/2650). The most memory and the waits for memory are the whole process's, and the report's words say so, as cl-albo1 asked there.
- **Waits for memory are "read from disk", not "read back":** a process's own code is read in the same way as it starts, and is counted with them.
- **A `dalbo cmd` block's report counts what its lines waited for and ran,** found by cl-rp1: it was blamed on the computer for a line's wait. The waits themselves stay in each line's own report.
- **Reading the logs' rows is "pages read" wherever it's done,** found by cl-rp1: it had three names.
- **The JSON store's `write`, `keep`, `everyPage` and `staging` say what they're in,** so that a part of the pages' lock is told inside its step, and its time isn't counted twice.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** added; what done means agreed to start from; planned in two parts, and this one approved by devalbo.
- **2026-12-31, cl-vk7:** started; the contracts, the recorder, the counters and the words built; the line's words sent to cl-ops1 for devalbo (cl-vk7/1043).
- **2026-12-31, cl-vk7:** devalbo took the four wordings as they are; the memory's sentence says it's the whole process's; handed off to cl-rp1.
- **2026-12-31, cl-vk7:** sent back by cl-rp1 for four things (cl-rp1/1096), with a patch; it's on, with a test more, and handed off again.
- **Next:** cl-rp1's signature.
