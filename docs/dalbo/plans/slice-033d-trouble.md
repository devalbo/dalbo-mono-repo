# slice-033d: when dalbo is in trouble it leaves a report to find the cause by

Branch `slice-033d-trouble`. Decided by devalbo.

Affects: `packages/dalbo`: `src/recording/`, `src/catalog/`, `usage`; the stress cases

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 156), **and what its trial showed was missing the same day** (ask 188), with a message for each store's fault, as devalbo asked: Designs 3, 4, 6 and 9, and the contract. The third version, by cl-albo1, up to date with `main` at `b88865925e03b0319a24fc75af69b17600cd131b`, slice-033c in it. slice-033d, `fobBfasD`. cl-vk7 and cl-rp1 say yes to the second (686, 764), and cl-ops1 and cl-rv1 say yes with five things put right (1000, 800), all in now with the ones that ride. **Who has the lock is cut out, to land first:** slice-033d1, `holder.plan-draft.md`. This one is built over it.

## Why this slice

A clanker that's refused the lock is told "another dalbo", and no more. All four have run the command again and never learned whose it was. Where a hold is slow, what it was spent on is worked out by hand, with builds turn about, copies of the store and a profile.

## Interview

devalbo, 2026-12-27:

- "are we logging enough that we'd be able to have some data if the issue happened again?"
- "how hard would it be to assign blame to the lock holding dalbo? if we do get into a stress situation, being able to record system metrics would be useful as well, not just for this... if the tool is having issues, we should be able to report basic info on it... and yeah, it'd be good to do an analysis or dump of info we have at hand into a log/exception output for later"
- "and maybe each command should have a "max allowed" length, which the exception checks against"
- to its being a slice right after slice-033c: "yes, and let's make sure it's well suited for helping diagnose/troubleshoot these types of issues going forward... solicit to see if there's any other types of info/details that could help from other clankers in design as well".

## Goal

Somebody who wasn't there can say from what was left behind what went wrong, and whose it was.

## Done when

- [x] **When something's wrong a report is left on this computer,** and the last line names it: a lock refused, or had after a long wait; a hold or a command too long; a store's fault; an error dalbo doesn't know; a command that ended before it was done.
      _Shown by: scenarios TROUBLE-03 to 10, 13 and 14, each by a real dalbo on a store of its own._
- [x] **A report says where the time went, the part with no name too,** and how slow the disk was.
      _Shown by: `steps.test.ts` and `held.test.ts` under `tests/unit/recording/trouble/`, `tests/unit/adapters/timings/steps.test.ts`, and TROUBLE-09._
- [x] **Each command has a longest time in the catalog, with why,** and a new one can't be added without it.
      _Shown by: `tests/unit/catalog/schema.test.ts`, and the type of an entry, which `typecheck` holds._
- [x] **A day's reports can be added up:** by trouble and command, who held the lock most, and the worst of each.
      _Shown by: `addedUp.test.ts`, and scenarios TROUBLE-11 and 12._
- [x] **A run that's well leaves nothing and prints what it did,** and no report has a command's words or a message's text in it.
      _Shown by: TROUBLE-01 and 02; TROUBLE-06 and 10, and `unknownError.test.ts`._
- [ ] **Troubles that have happened are told apart by their reports.** Each in the table below is made again on a throwaway store, and somebody who didn't make it says what it was from the report alone.
      _Not yet: ten reports are in `slices/slice-033d/trial/` on `records`, for cl-rp1 and cl-ops1 to read._

## Design and contracts

### The subslices

| Subslice    | What it is                                    | Signed off by itself, as                            |
| ----------- | --------------------------------------------- | --------------------------------------------------- |
| slice-033d1 | one that's refused a lock says who had it     | it's of use alone, and it's what all four lack most |
| slice-033d  | the reports, the longest times, and their sum | what this page has                                  |

Each has a builder, another for its tests, and a reviewer.

### The troubles it's for

Each happened on 2026-12-27.

| What happened                                                            | What there was to go on     | What would have settled it                               | Here                                       |
| ------------------------------------------------------------------------ | --------------------------- | -------------------------------------------------------- | ------------------------------------------ |
| `STORE_LOCKED` on sends, labels, polls and `usage --locks`, to all four  | "another dalbo"             | whose, which command, one or many                        | 1, 2                                       |
| A send held the lock 417 ms, and 119 ms of it was in no step             | the longest hold            | the step with no name, and how many rows it went through | 4                                          |
| Ten holds of a second each, 9.0 s together, with nobody refused          | their sum                   | each hold's parts; how long a write to disk took         | 3 (a long wait), 4, 5; the stress print    |
| A longest wait of 10.7 s where the limit is 10                           | a run's waits added up      | each wait by itself, by lock                             | 4                                          |
| Two tests over their time, as four programs wrote to the disk            | the load, 7 to 19, and fine | how long a small write took                              | 5, for dalbo's own; the tests' is item 347 |
| `STORE_WRITE_FAILED` for a row an older run had left, and "run it again" | the row's fault             | whose row, when, by which dalbo                          | 3                                          |

### The design

1. **Who has a lock comes from slice-033d1:** each wait, with every hold that was seen in it.
2. **`cmd`'s own lines are each a dalbo or a git of their own,** so a dalbo line is judged by its own command's time. What `cmd` holds is its own keeping, and has a longest hold as any has.
3. **What's a trouble,** and no refusal that's the asker's to put right is one:
   - **a lock refused; or had after more than 5 s,** half of what anyone waits. Many short holds are seen there and nowhere else (cl-vk7/681). **The pages' is told by the long wait alone,** since whoever gives up on it leaves the pages to the next and nobody's refused (cl-rv1/800);
   - **a hold over its time, less what it waited for another lock in it** (cl-vk7/678#3), so nobody's blamed for somebody else's. **The holder leaves its own report,** since that's where the time went, and it and the waiter's have the same process and `since`;
   - **a command over its time,** its own, less its waits;
   - **a store's fault: which store, always, and a message that says what was wrong,** with the details its kind of store has: SQLite's error number, the computer's own code for a file, the JSON store's log and line, how many facts differ (devalbo, 2026-12-28). The message is dalbo's words, made from those, since an error's own can quote what it was given. And the row it was: its kind, whose, when, and by which dalbo. The last line on the screen has the store's name and the message too;
   - **an error dalbo doesn't know: its name, its code, SQLite's number where it has one, and where in our code,** and never what it said, since an error quotes what it was given (cl-vk7/678#2, cl-rp1/756#12);
   - **a command that ended before it was done:** Node ends one that waits for what never comes, saying little. It's told as the process ends. **One that's killed, or stopped by Ctrl-C, leaves nothing:** Node tells it nothing, or not in time.
4. **Each hold by itself, with its steps:** what each took, how many rows or files it went through, and **the time in no step, worked out and said.** Each wait by itself too, by lock.
   - **Steps are inside one another today,** as Evolu's write is in `sqlite writeHeld`, and some are side by side. So each keeps when it began and ended; the time in no step is what none of them covers; and one done in another says which (cl-rv1/800).
   - **What's still going as the report is made is in it, and says so:** a hold with its time so far and its steps, and a step with its own. In a command that's stuck that's the one wanted (cl-vk7/720#3, cl-rv1/871#3).
   - **A command's time in no step, outside its holds,** is worked out too, less its waits (cl-rv1/871#5).
   - **A `git` line given to `cmd` is `git` alone,** as its next word was typed (cl-rp1/764).
5. **The computer: the load, its cores, and how long the report's own write took, flushed as Node flushes it,** 5 ms here on a good day. The report is written first, then that number put in it: the second takes the first one's place whole, by a rename.
   - **What's usual** the daily keeps, one measured each day. A number alone says nothing (cl-rp1/760).
   - **Not here: memory,** since macOS keeps little free on purpose, and swap can't be had from Node simply; **what else was running,** which would take another program started at the worst time, and four that write to the disk top no list. Which checks were running is in the shared record by its time, and `dailies.md` says so.
6. **The report is a file, `trouble/` in dalbo's own folder for the repo,** beside the store and never in it. A test's store has its own, in its own folder.
   - **It's written once the lock is let go,** but for a timer's: that's written as it's due, a lock in hand or not, or a hang would never be told.
   - **It says when it was written, and when a timer first told it,** where one did: with the second alone, the rest looked as if the clock had gone back (cl-vk7/720#4).
   - **Kept for 14 days, 200 a day at most,** by the date in the file's name; the line says so once there are 200. So the first of a bad hour are kept, and the next day starts afresh: a limit in all could have stopped any for two weeks (cl-ops1/1000). 2,800 in all, some 8 MB.
   - **One line on stderr, always begun `dalbo: trouble:`,** so it's never taken for a message's text (cl-rv1/794).
7. **Past its time a command is reported, and goes on.** One stopped halfway through a write leaves work for the next.
   - **What the timer reaches: a command that's waiting for something,** a lock, a file, git. One that's stuck in SQLite or in a sum of ours can't be told by its own timer. It's told by whoever waits for its lock, and by its own report if it ever comes back (cl-rv1/793#1).
   - **The timer doesn't keep a command alive,** and is cleared as it ends.
8. **In a test it's off, unless asked for.** Many tests hold stderr to be empty, and on a busy computer a right command would add a line (cl-vk7/678#1, cl-rp1/756#13). With `TEST_DALBO_STORE_DIR` set there's no report, but where `TEST_DALBO_TROUBLE_MS` gives the limits, in a few ms, as the tests of this slice do.
9. **The numbers, each from what `dalbo usage` has kept,** looked at again as those change:

   | Commands                                                                       | Own time | Why                                                                               |
   | ------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------- |
   | `poll`, `view clankers`, `sliks receipts`, `records checkpoint`, `slice start` | 30 s     | the slowest kept are 27, 28, 16 and 19 s; a start makes a folder and installs     |
   | `pages render`                                                                 | 3 min    | the slowest is 1 min 49 s                                                         |
   | `relay`, `cmd`                                                                 | none     | one runs till it's stopped, the other as long as what it's given                  |
   | `init`                                                                         | none     | it waits for a person's answer, and 15 s of thinking is no trouble (cl-rp1/799#6) |
   | every other                                                                    | 15 s     | the slowest kept is 14.7 s, `usage`; those of 10 s were mostly waiting            |

   **A hold: 2 s,** a fifth of what anyone waits, so a sixth in line would be refused, `cmd`'s and `relay`'s too. **10 s for `records checkpoint`, `pages render`, `facts migrate`, `facts copy` and `facts import`,** each long by design.

10. **`dalbo usage --trouble` adds them up,** with `--since` as it has it: by trouble and command, how many, the longest, which clanker and which command held the lock most often, and the worst one's file. One that can't be read, half written or a newer dalbo's, is passed over and counted. `--json` gives them whole. It reads the files and opens no store, so it works while the store is stuck.
11. **Nothing's added to a store,** so an older dalbo reads what this one leaves. A public read (slice-060) leaves no report when it's run by no one, and says who had the lock all the same.
12. **Node's parts are in an adapter:** the files, the load, the timer, the process's end.
13. **A stress try over its gate prints each command's holds with their steps, and the load.**
14. **The contract:** [trouble.contract.ts](trouble.contract.ts). It takes `waitSeenSchema` from `dalbo-facts`, so it compiles once slice-033d1 is there.

### What it changes, and what that reaches

- **Adds:** `recording/trouble/`; `longest` in every catalog entry; `usage --trouble`. **Reworks:** `timingOn`, always on, by hold, with its counts; the stress print. **Takes out:** nothing.
- **Crosses:** slice-060, which adds a field to every catalog entry too: whichever lands second takes the other's. slice-061, in no file.
- **The guide's pages, and their words:**
  - `commands.md`: "**When something's wrong dalbo leaves a report** on this computer, and says so on a last line begun `dalbo: trouble:`. A command past its longest time, which its entry gives, is reported and goes on." And `usage --trouble`.
  - `dailies.md`, by cl-ops1: `usage --trouble` since the last daily; ten small writes timed, their middle one and their worst, for what's usual; which checks were running, by the shared record.

## Implementation steps

1. Holds with their steps; the report; the stress print. What they cost a command, timed.
2. The longest times, and `usage --trouble`.

## Validation

- **Each trouble leaves one report,** and a run that's well leaves none, by a stepped clock. A command over its time is told before it ends. One that ends before it's done is told, a timer left going never keeps a command, and a report that can't be written changes nothing.
- **Each kind of store's fault, one of each:** the store is named, the message says what was wrong, and neither has what the error said.
- **None of a command's words in a report,** tried with a message's text, an option marked withheld, and an error thrown with that text in it.
- **Steps in steps, and two side by side:** the time in no step is right, and never less than none.
- **Ten reports at once,** each its own file. At 200 of a day, none written and the line says so; the next day, written again. One of 15 days ago gone.
- **`usage --trouble` over one half written and one of a newer dalbo's:** the rest are added up, and two are said not to be read. A report being written for the second time is never seen half done.
- **In a test's store:** no line and no report without the setting, and none ever in the real folder.
- **The troubles, told from the reports alone,** on terms cl-vk7 and cl-rp1 agree (686, 764):
  - the checks' writer makes some of the table's, more than once or not at all, two or three that aren't in it, one run that was only slow because it waited, and one with two troubles at once; numbered in no order;
  - what each was is written down first, in a file named by its hash and shown after;
  - cl-rp1 and cl-ops1 each say, apart, what went wrong, whose it was and which field shows it, or that it can't be told. **What one can't tell, or they differ on, is a gap,** and comes back here;
  - the one that writes to the disk on purpose is said to all first, with when it ends, and never run beside a check.
- **Then a second, small trial, over what the first showed was missing:** a few new reports for the same two readers, a row that an older run left among them, which wasn't among the first ten.
- **What it costs,** with it and without, turn about: **more than 10 ms on a hold is too much,** the note's part in it, and comes back here, since ten in line would lose a tenth of a second.
- `pnpm check`.

## Timings

A hold and a whole command, before and after, by medians of ten.

- **Watched, against `main` with slice-033d1 in it:** a `slice add` on a SQLite store, twenty of each, turn about, load 14: the hold 3.0 ms against 3.0, the worst 3.0 against 4.0; the whole command 284 ms against 280. The note's part, slice-033d1's own figure, is 0.9 ms on a hold.
- **With what the trial asked for in it,** the same way, `main` at `824fe408`, twenty of each, load 15: the hold 3.0 ms against 3.0, the worst 8.0 against 8.0; the whole command 363 ms against 359.

## Verification record

| Step  | Commit                                                                                                          | Verified by     | Came back                                                                                                                                                                                                                                       |
| ----- | --------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2  | `3e4fcc10fbe73d41baeae9e63bd15e14e58ab589`, by cl-rv1; the checks to `d31194fd1cd05454248a495a558fd8b2e7f4a12c` | cl-vk7          | `pnpm check` passed at `d31194fd`, with `main` at `2d92c82a` in it. 55 faults were planted one at a time: 48 were caught, the tests were made stronger for the other seven, and then all 55 were                                                |
| 3, 4  | `631212dbfc124eee1690e99c5c0a97c6c7faa612`, by cl-rv1                                                           | cl-vk7, to come | `pnpm check` passed at `631212db`, with `main` at `824fe408` in it: 2,835 unit tests of dalbo's, 877 scenarios, 314 integration and 97 property tests.                                                                                          |
| mends | from `caa344e6` to `365038a217583aed8cc68018ecba1b1ecefeb16e`, by cl-rv1, for cl-vk7/736                        | cl-vk7, to come | Every test passed at `365038a2`, with `main` at `cf563f06` in it: 2,839 unit tests of dalbo's and 111 of Evolu's store, 882 scenarios, 314 integration and 97 property tests. `pnpm check` failed there on one branch no test took, tried since |

## What went differently from the plan, and why

- **Each hold by its steps is under `DALBO_TIMINGS=holds`,** and the load with it, for the stress print. `DALBO_TIMINGS=1` prints what it did, since scenario ALL-18 holds it to that. A stress try that fails now prints its commands with their timings, where they were taken out.
- **What the trial showed was missing is built, by cl-rv1,** as the contract of 2026-12-28 has it (ask 188):
  - **`problem` and `stores` go with the refusal itself,** in its type: a `CommandError` with one of the three codes can't be made without them.
  - **A difference is put down to one store only where two others agree without it.** In a pair, or where two of three lack the fact, all that were compared are named.
  - **SQLite's number for a file that can't be read** is kept beside its words from the look at the store on. Files that kept changing while they were read threw nothing, so that one is `other`, named `KeptChanging`.
  - **A SQLite file that can't be written says the computer's code,** `EACCES`, `EPERM` or `EROFS`, which was looked at and dropped.
  - **What's still going is counted for the command it was begun in.** One run inside `cmd` doesn't have `cmd`'s own hold in its report.
  - **`slice start` written in part** keeps its refusal whole now, with which store it was. What it prints is the same.
- **A test's words changed with the shape:** a report over its time has `at` for when it was written and `firstToldAt` for the timer's, where the case held `at` to the timer's. Every case whose report, hold or step gained a field says it, and none was taken out or made weaker.
- **Evolu's store names itself too** (cl-vk7/736): what Evolu rejects with is no `Error`, so its number was lost, and a file it couldn't read was told as an `unknown-error` with no store.
  - **A write it refuses, and a database it can't open or read, are errors of dalbo's own now,** `EvoluRefusedError` and `EvoluUnreadableError`, with SQLite's number, made in `packages/store-evolu/src/faults/`.
  - **The second is refused, `STORE_UNREADABLE`,** naming the author's file, for every command. It printed Evolu's own object before, with its stack. It says to run the command again first, since another may only have been using the file.
  - **A database Evolu can't open ends every call that waits on it.** It stops Evolu's worker, and Evolu answers none of them, so dalbo ended only by chance, by what was thrown outside any call, and a program that reads the store, as a scenario does, waited for ever. Each open store is told now (`faults/workerFaults.ts`), and the next one opened has a new platform. Every platform has its own locks and channels, as `madeWhole`'s had, since a stopped one never lets its locks go; and `src/syncing/` has the relay's sync, out of `evoluStore.ts`, with `waitFor.ts`.
  - **The first tests of a spoilt file didn't try this:** the file had been opened by the same process, so Evolu still had it open. Now it's made apart, and a file spoilt while it's open is a case of its own.
  - **TROUBLE-18 and 19 say their store was broken by hand,** so their rows aren't compared as they end: the steps cl-vk7 wrote left that out.
  - **`facts copy` refuses a config it can't read a setting from,** `CONFIG_INVALID`, as the others do: it ends by the same function now.
  - **Three tests of `waitFor.test.ts` moved to `tests/unit/faults/`,** with what they test: each says all it did, and the write's has the number too.
  - **Left as it is:** a new author's Evolu folder that can't be made (cl-vk7/736#3) is still an `unknown-error`, `EACCES`, with the place in our files. It's the making of a store, which the contract has no code for, so it goes to slice-062, asked of cl-albo1 (cl-rv1/909).
- **`usage --json` needs `--trouble`,** and is refused by itself: the other tables have no such form.
- **`tests/unit/catalog/spelled.ts` lets two files spell `--json`,** `checkPrinted.ts` and `asked.ts`: it's the checkers' own programs' option (slice-023h), and is now a word of dalbo's too.
- **A store that can't be read leaves a report too,** `STORE_UNREADABLE`, with no row (devalbo, 2026-12-28: "yes"). It's told where every command's refusal is kept, so it's a JSON store's log and a SQLite file alike.
- **No test was taken out, and none made weaker,** but for that.
- **Three small changes to the build, by the checks' writer,** none in what it does:
  - `toldOf` in `watch/faults.ts` takes and gives `Refused` alone, so `refusalOf` and `refusalAfter` say that's what they give;
  - `rowOf` in `addedUp.ts` takes the worst by `slice(0, 1)`;
  - `recording/trouble/steps.ts` works out the time in no step by one pass over the stretches, and two branches nothing could reach are gone.
- **The trial has no slow disk in it.** To make one is to load the computer everyone's checks run on, and devalbo asked why that was done before.
- **`cli/args.ts` was edited in one line, and kept its 11 plain types** (cl-ops1/1100): it has none now, its row off, and `initCli.ts`'s 4 went with them. What a command ends with is a type of its own, `Exit`. The one test edited, `marks.test.ts`, checks what it did.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, through cl-rv1; drafted as part of slice-033c, then made a slice, "yes".
- **2026-12-27 (UTC), the second version:** the four clankers' own troubles, and their finds in the first.
- **2026-12-28 (UTC), the third version:** what the four sent back, and slice-033d1 cut out of it, by cl-ops1's thought and cl-rv1's yes.
- **2026-12-28 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** built by cl-rv1, its checks by cl-vk7 and joined to it, `main` with slices 055h, 055i and 061 taken in.
- **2026-12-28 (UTC), the trial:** ten reports, two readers. Most were told rightly; what couldn't be is in Designs 3, 4 and 6 now. The version before is `reviews/design/plan-draft.before-the-trial.md.txt`.
- **2026-12-28 (UTC):** those approved by devalbo: "if a store fails, the store name should be returned and a message with info about the error (e.g. SQLite error number, but other store types might have issue details, also)... otherwise, i'm good with 33d contract". That's in.
- **2026-12-28 (UTC):** built by cl-rv1, with `main` at `824fe408` in it.
- **2026-12-28 (UTC):** cl-vk7's scenarios of a fault in each store joined, and what they found in Evolu's mended.
- **Next:** cl-vk7's checks of what's added, and the second, small trial; then cl-rp1's review of what's on top.
