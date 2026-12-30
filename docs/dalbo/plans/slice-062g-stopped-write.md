# slice-062g: a write that was stopped between two stores is finished by the next one

Branch `slice-062g-stopped-write`. Decided by devalbo.

Affects: `packages/store-combined`; `packages/dalbo`: `src/adapters`, `src/commands/signed`, `src/recording`; `packages/store-interface`; `packages/store-evolu`

**State: approved by devalbo with its two contracts (devalbo, 2026-12-29T17:40:31.718Z: "i'm fine, as long as we can retroactively identify duplicate slice add and sliks tx"), by cl-albo1. The condition is in: a Done when, 8's last point and two cases.** All but 10 was agreed by cl-vk7 (909), cl-rv1 (1047) and cl-rp1 (954); 10 by cl-vk7 (913), with what cl-rv1 (1049) and cl-rp1 (955) found put in. Added as slice-062g, `VcFw2nF3`, a subslice of slice-062. Built after the move, slice-062f, and before the third part.

## Why this slice

A dalbo killed between two stores leaves them apart, so every command after it is refused, `STORE_PARITY`, till somebody types `facts copy`.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- The same day, of a write killed between two stores: "for 62d, we might have to accept that and maybe compensate somewhere else instead?".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

A write that was stopped is finished by the stores themselves, and whoever made it isn't led to make it twice.

## Done when

- [x] **A write killed between two stores is finished by the stores themselves,** before the next write, and a line says so. _Shown by:_ STOPPED-01 to 07, on real programs killed partway; `writeKilled.test.ts`, at seven moments; the finishing in each pair of stores, in `store-tests`.
- [x] **A store that's lost, or a fact that two of them hold differently, is still a person's to look at.** _Shown by:_ STOPPED-40 to 42; `store-combined`'s `stopped/finishing.test.ts`.
- [x] **A command that was killed while it had a lock is in the log,** once, for later: which, whose, when, and how far it got (devalbo, 2026-12-29T17:09:48.164Z). _Shown by:_ TROUBLE-30 to 38; `recording/trouble/killed/`'s tests and `killedLog.test.ts`.
- [x] **Two slices added alike, or two messages sent alike, can be found afterwards,** from the rows alone, however they came about (devalbo, 2026-12-29T17:40:31.718Z). _Shown by:_ `duplicates.py`, by hand on a store of real programs: a `slice add` and a `sliks tx`, each killed, stopped once and typed a third time. Both pairs found, and neither the slice of another name nor the message to somebody else.
- [x] **Where only an author's own dalbo may finish it, in their Evolu database,** everybody else's commands go on meanwhile, and `poll`, `status` and the author's own commands say so. _Shown by:_ STOPPED-20 and 21; `metWords.test.ts`.

## Design and contracts

Contracts: [stoppedWrite.contract.ts](stoppedWrite.contract.ts), and Design 10's, [killed.contract.ts](killed.contract.ts).

### The subslices

This is one. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **A write is noted before the first store has any of it.** A file for each in `unfinished/`, in the store's folder: the command, when, each row's kind, id and author, and the stores it's for. Not the rows: each store has a write whole or not at all. It's synced before the first store writes.
2. **A note is `going`, of a write under way; or, once it's been looked at under the lock, `ended` or `finished`.** `going` says nothing to whoever has no lock, since the write may be going well, and may yet be undone. `ended` says exactly which rows which store still lacks, and is trusted by anybody. `finished` says that somebody else finished it, and is there for its author alone; it explains no gap.
3. **Finishing is the first thing done once the folder's lock is had,** before `exclusive`'s body, and before SQLite's `BEGIN`: a write of its own, which stays though the command after it fails. So the command reads, and takes its next number, from stores that are whole.
   - Each noted row is asked for by its id in every store, and whichever lack it are given it, the JSON store first.
   - Then the note goes, where whoever finished it ran it. Finished by somebody else, it's written again as `finished`, till its author's next write; where an author's Evolu still lacks its rows, as `ended`.
   - **A note for a store the config no longer has** is finished in those there are, and goes.
   - A write that no store had any of leaves only a note, which goes with nothing said.
   - **One that every store has, its note still there,** was killed after SQLite's COMMIT, or its note couldn't be taken away or came back after a power cut. Which of them, nobody can tell. Nothing is written, nobody else is told, and its author is, as in 8, in words that are so of each.
   - **Two at once:** the second waits for the lock, and finds no `going` note.
4. **A note is taken away after SQLite's COMMIT, and before the folder's lock is let go.** One that can't be taken away then is no failure of the write, which is kept: the next one takes it. So a command that writes and then fails, whose rows SQLite undoes and the others keep, is finished as a killed one is, and item 206's gap closes.
   - Undone in every store, its note is taken away. **Where an undo failed, the note stays, and the refusal says the write will be kept.**
5. **No store is asked for a row it will never take.** Before the note, each is asked whether it would refuse any of them for good. Evolu does, for a row over its `maxMutationSize`, and works that out before it stores any. So nothing the JSON store has is ever finished into a refusal. **Where a finishing is refused all the same,** it's most likely what passes, as a full disk: the note stays `going`, the command fails in that store's own words, naming the note's file, and the next write tries again. A row is asked about as it's kept, its author with it, or none, since Evolu counts the author in its size.
6. **A read writes nothing.** Without the lock it trusts `ended` notes alone. Where a gap is still there it looks again under the lock, as it does now, **and there it looks at every kind it was asked for, under one hold:** by `one-moment`, a slice is never given without its state. A gap that a `going` note explains there is a stopped write: the rows are given, from whichever store has them.
   - **`addedSince` asks the notes too,** since it refuses any gap, and a row that waits for its author is one.
7. **What isn't finished is refused as today:** a gap with no note; a note that can't be read, whose file is named; a row that two stores hold under two authors; a store that's lost, which a note never fills with its rows alone.
   - **After a power cut a gap may have no note,** since SQLite's last commit isn't flushed to the disk on a Mac (`fullfsync` is 0, tried by cl-vk7) and a note's removal may be. So a gap with no note isn't always a store gone wrong. It's refused as today, and `facts copy` mends it.
   - **Opened alone,** by `DALBO_STORE`, a store makes no note and finishes none.
   - **An older dalbo knows nothing of notes:** its `facts copy` fills the gap, and the next write by this one takes the note away.
   - **`facts migrate` gives an old row a new id,** so a note may then name none. Its gap is refused, as today, till the third part.
8. **`slice add` and `sliks tx`, asked for the same thing again after a kill, are stopped once.** They're the two commands that make a new thing each time they're typed. Somebody runs `slice add --name second`, it's killed, and they type it again: today they're refused, and find the first; finished with no word, they'd have two slices. So it writes nothing of its own, says what's there now, and exits 2, `WRITE_FINISHED`. Typed again, it goes on.
   - **The same thing, and not only the same command** (cl-rp1/952#1): every row the command is about to write is held to the rows of its own kinds that the note names, whole, **but for the time, the number, and each id made from those,** as a message's own, which its other rows have. So a message with `--about`, `--label`, `--supersedes` or `--asks` where the first had none is another, and so is a slice with an owner; there's no list of what counts, and a field added later is covered (cl-vk7/909, cl-rv1/1047, cl-rp1/954). `--asks` to several is several messages in one write, held to each other all together. So another `slice add` is never stopped, whatever its author has or hasn't seen: it says the line and goes on.
   - **Two alike can be found afterwards, for good, by the rows alone:** the same author, and every row the same but for the time, the number and each id made from those, at two times. It needs no note, log or new row, so it finds those from before this slice too. [duplicates.py](trial/duplicates.py) does it, till there's a command (item 410). It says that two are alike, and not whether somebody meant them to be. **So no row that's the same twice may be merged or dropped by a finishing.**
   - **Two that somebody means to be alike,** as two messages that say "yes": the second is stopped once, and typed again it goes on.
   - **One refused by its own rule first,** as a second purpose subslice, is refused as today, and has the line too, so its author knows why it's there.
   - **Several notes of one author's** stop it once, and each has its line.
   - **A line of a block is noted by its own command,** as `slice add`, and not as `cmd` (cl-rv1/1044#1).
   - **Whoever finished it.** With several clankers writing, the next to write is likelier somebody else: their write says its line, and the `finished` note stops its author once (cl-vk7/898). Any other command of its author's says the line, goes on, and takes the note away.
   - **Every other command that writes says the line and goes on,** by its author too. So none is stopped with its work done, as `check` and `cmd` are written once theirs is (cl-rv1/1040). Why each needn't be stopped, by reading `main` at `6aed73c1`:

     | Command                                               | Typed again                                                                |
     | ----------------------------------------------------- | -------------------------------------------------------------------------- |
     | `slice set` of a state, `label`                       | it says that it's so already, and writes nothing                           |
     | `slice assign`, `slice set --owner`                   | a row more, that says the same owner                                       |
     | `slice start`                                         | it's matched with the start that's kept, and goes on from it or is refused |
     | `poll`, `sliks rx`                                    | the marks are the same                                                     |
     | `check`, `cmd`                                        | they do run twice, and two runs are what's kept                            |
     | `facts copy`, `facts import`, `facts migrate`, `init` | what's there is found there                                                |
     | `records checkpoint`, `pages render`                  | they write pages, and no row but their own run's                           |

   - **It's stopped at its one write, before it has done anything.** A new command that makes a new thing each time says so in its catalog entry, `makesANewOne`, with how it knows the same thing again, and a test finds each command that writes with no answer to that.
   - _For devalbo to say yes to._
9. **What's said, on stderr:** the command's own rows, as `facts copy` names them. Its author's waiting runs, which every write carries, are counted and not named, ` and 10 of its runs` (cl-rp1/952#2). _To be tried on people before it's approved:_

   | When                                                                                                                     | What                                                                                                                                                        |
   | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | a write finished another's                                                                                               | `dalbo: cl-b's slice add, stopped at 16:21, is finished: sliceAdded slice-014`                                                                              |
   | the same `slice add` or `sliks tx`, by the same author, whoever finished it                                              | `dalbo: WRITE_FINISHED: your slice add of 16:21 is in every store: sliceAdded slice-014`, then `nothing more was written: run it again if you want another` |
   | another command of its author's                                                                                          | `dalbo: your slice add of 16:21 is in every store: sliceAdded slice-014`                                                                                    |
   | it waits for its author, in `poll`, `status` and the author's own commands alone, and only where the reading met the gap | `dalbo: cl-b's slice add, stopped at 16:21, isn't in evolu yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b`                     |
   | a read met one, under the lock                                                                                           | `dalbo: cl-b's slice add, stopped at 16:21, isn't in every store yet: the next write finishes it`                                                           |
   | a commit failed, or an undo did                                                                                          | `it's kept, and the next write puts it in sqlite too: don't run it again`, in place of today's advice                                                       |
   - **Five more words on it,** asked by cl-rv1 (1093) and said by cl-albo1 (2513):
     - `WRITE_FINISHED` is on stdout, as every refusal is. "On stderr" above is of the lines that let a command go on.
     - A row is named as `facts copy` names it, by the same function, so with the start of its id: `sliceAdded slice-014 q1ZhQ92x`. The table left the id out by mistake.
     - Its author's waiting runs are counted, and not their rows. For one, ` and 1 of its runs`.
     - Every row of a message is named, on the one line, `slikWritten` first.
     - A note that can't be read is named on stdout, in `STORE_PARITY`'s own words, by its path in the store's folder.

10. **A command that was killed is logged, by the next one that finds what it left** (devalbo, 2026-12-29T17:09:48.164Z: "if we kill a slice add or sliks tx or anything like that, log it for later analysis"). A killed command can write nothing itself, so today it leaves nothing. Its contract is `killed.contract.ts`.
    - **What makes a report is the lock's own `holder` note, and nothing else** (cl-rv1/1049): whoever has just had a lock, a write, or a read that needed one, and finds there a note whose process is gone, files it. A write's note only adds to it, since one is left too by a write that was refused and said so. Today that note is written over, or for SQLite's lock taken away, unread: it's read first.
    - **All three locks:** the folder's, the pages' and SQLite's own. One process may have had two, as one that's killed while it writes its pages has. So the finder looks at all three notes, and what one process left is one report, with each lock it had.
    - **Filed once, however many find it:** the finder reads the notes, then looks for a report that has this lock, process and `since` already, files one if there's none, **made only where no file has its name, in one step,** so it never writes over what another has added (cl-vk7/913#1), and only then writes its own note over the old one. The file is named by the killed process and the earliest `since`. So a finder that's killed itself, or two at once under two locks, come to one file.
    - **A file of its own, and never a trouble in the finder's report** (cl-rp1/955): an older dalbo passes over the whole of a report with a kind it doesn't know. By itself, all that one sees is one more it couldn't read, counted.
    - **How far a write got:** filed first with what it was writing, by kind and how many, from its own note, by the same process. Which stores had it is known only once somebody finishes it, or finds that no store had it, so whoever does puts that in the same file, with who and when. A read files the first, and leaves the second to the next write.
    - **Where it departs from slice-033d's reports, each said in the contract:** nothing more on stderr, since for a write 9 has its line and for any other there's nothing for a person to do; named by when it had the lock, and not by when it was told, so `--since`, the 14 days and the 200 a day go by that; and its sentence is of the killed command, and who found it.
    - **`dalbo usage --trouble` has it as `killed`, under the killed command,** how many and the latest file. Its longest and who held most are blank: none of that's known of it.
    - **What it can't tell.** Whether it was a kill, Ctrl-C, a crash or a power cut: `killed` means "it ended with a lock". Who ended it, where that was our own code or a clanker, is slice-072's to log, and the process's number and time match the two (devalbo, 2026-12-29T17:10:12.644Z). Nor which dalbo it was, where it wrote nothing: only the finder's is there. One whose note couldn't be taken away, and which then ended as it should, is logged as killed.
    - **What isn't logged:** a read that was killed with no lock, as most reads have none; one killed while it waited, before it had a lock; one from longer ago than the 14 days (cl-vk7/913#2); between having the lock and its note being whole, or after the note went; one whose process number is somebody else's by then, most likely after a restart; one whose note an older dalbo wrote over; and one on a day that had its 200. None of those loses a row.
    - **It's kept 14 days on this computer, as every report is,** and never in git. None of its words are there.

### What it rests on

| It relies on                                        | The source says                                                                                                                              | Where                           | So                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| a file put in place by a rename is never half there | "rename() system call guarantees that an instance of new will always exist, even if the system should crash in the middle of the operation." | `man 2 rename`, macOS           | a note is there whole, or not there                            |
| a synced file is on the disk                        | only tried                                                                                                                                   | Node 26.15.1, `FileHandle.sync` | as the JSON store's journal does; a test stops after each step |

Nothing more is offered for this job, by our own three stores, at `6aed73c1`: none can hold a write of another's.

### What it changes, and what that reaches

- **Adds:** the notes, `WRITE_FINISHED`, `makesANewOne` in the catalog, and one question to a store, what it would refuse for good. **Reworks:** `writes.ts`, `looks.ts` and `shortReads.ts`. **Takes out:** the advice to run `facts copy` after a commit that failed.
- **A folder more in the store's, `unfinished/`,** and no row and no migration. It's left out of a backup, and nothing in git has it. No value a person typed is in it.
- **What people see changes:** the lines of 9, and `STORE_PARITY` after a kill, which goes.
- **Reworks the trouble reports too:** a second kind of file in `trouble/`, and rows of its own in `usage --trouble`.
- **The guide's pages, and their words:** `docs/guide/recipes.md`: "Was a slice added twice, or a message sent twice?", which is there already; and "Which commands were killed? `pnpm dalbo usage --trouble`, its `killed` rows." `docs/guide/stores.md`: "A write that was stopped between two stores is finished by the next one, and you're told. If it was your own command that was stopped, look at what's there before you run it again."

## Implementation steps

1. A store's answer to what it would refuse for good; the notes, made and taken away.
2. Finishing, under the lock. 3. The reads. 4. What's said, and `WRITE_FINISHED`.

## Validation

- **Stopped at each step,** by a kill after each single file operation and each store's write, on each set of two and on all three, which are the ones that make a note: the next write finishes it, each store has the same rows, and one line is said. Stopped as it finishes: the next one does.
- **A read beside a write that's under way,** held between two stores: let finish, and refused. Neither says "stopped", and the second gives no row of it.
- **A reading of two kinds, with a finishing write put between them:** never a slice with no state.
- **Two at once, after a kill:** both write, the stopped one is finished once, neither is refused, and the two slices they add have two numbers.
- **The command after it fails:** what was finished stays finished.
- **Another author's gap in Evolu:** three commands of somebody else's go on, and none waits for the lock because of it; the author's next write ends it, and so does the `facts copy` that's named.
- **A row over Evolu's size:** refused with no store having any of it.
- **Killed, then somebody else writes, then its author types it again:** one slice, and its author is told.
- **The same thing, by a property:** what two sets of options would write is the same thing just where the options are the same, for `slice add` and `sliks tx`.
- **Each option of `sliks tx`, and `slice add --owner`,** typed again after a kill: stopped once. With one option more or less: it goes on.
- **`slice add --purpose` typed again after a kill:** its own refusal, with the line.
- **Two alike, found afterwards:** a `slice add` and a `sliks tx` each killed, stopped once, and typed a third time so that it goes on: by `duplicates.py` over the store that's left, both pairs are found, by their numbers and times. With another recipient, or another name, neither is.
- **The same thing asked for again:** stopped once, then goes on; another author's, or another command, isn't. Of the commands in 8's table, each goes on.
- **A run of checks that ends** while its author's other run, killed, has a note: both runs are kept, and its exit is the checks'.
- **Killed after SQLite's COMMIT, its note there:** its author's `slice add` is stopped once, in 9's words, and one slice is there. A note that couldn't be taken away, and one that came back: the same words.
- **Another `slice add`, of another name,** after a kill, after one refused by its own rule, and after "it's kept": it goes on, with its line. The same for another message.
- **A `slice add` killed inside a block,** and the block typed again: it stops at that line.
- **A write that carried its author's waiting runs:** the line names the slice alone, and counts them.
- **A note for a store that the config no longer has:** finished in those there are, and taken away.
- **The line for a row that waits for its author:** in `poll` and `status`, and in the author's own; not in somebody else's `slices`.
- **An `ended` note whose gap an older dalbo's `facts copy` filled:** nothing is said of it, and the next write takes it away.
- **A finishing refused once, as by a full disk:** the command fails and names the file; the next one finishes it.
- **A noted row with no author,** from an import: finished in SQLite and the JSON store.
- **A power cut's order:** the note's removal lost, and SQLite's last commit lost with the note gone.
- **Killed, and logged,** each at an event the test reaches:
  - **one report and one only:** a `slice add` between two stores; a `sliks tx` before the first store had it; a `poll` with the lock had, as it marks what it showed; one killed as it wrote its pages, with two locks; one on SQLite alone; two finders at once, under two locks; a finder killed after it filed and before its own note; a finishing refused twice; a read first and then a write, filed by the read, and which stores had it put in by the write
  - **none:** a read killed with no lock; a pages' note from 15 days ago, met twice; one killed while it waited; one that ended as it should; a COMMIT that was refused, and then another write
  - **`usage --trouble`** has each under its own command; an older dalbo's passes the file over, counted, and the finder's own troubles are still there.
- **What isn't finished,** each of 7, a store lost with a note there among them.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `slice add`, `sliks tx`, `poll`, `status`, `facts copy`, `store-held`, `trouble` and `common`, on every set.

## Timings

A note costs 9 ms, the middle of 200, by a trial on this computer at a load of 9. `slice add`, `label` and `slices`, before and after, kept and shown.

Kept, on the trio, the middle of nine each, taken in turn, at a load of 21 to 23 with other suites running. Before is `816ec4ac`, after is `f67fd136`. Each difference is smaller than its own spread:

| Command     | Before              | After               |
| ----------- | ------------------- | ------------------- |
| `slice add` | 709 ms (667 to 751) | 741 ms (665 to 775) |
| `label`     | 723 ms (660 to 881) | 700 ms (642 to 822) |
| `slices`    | 596 ms (528 to 709) | 566 ms (555 to 663) |

## Verification record

| Step                    | Commit                 | Verified by                        | Came back                                                                                                          |
| ----------------------- | ---------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1                       | `3cc0fe7a`             | cl-vk7's tests; cl-rv1's scenarios | nothing                                                                                                            |
| 2                       | `365c1303`, `3d66e759` | the same                           | a half-written note was never cleared: `5a545db3`                                                                  |
| 3                       | `98ef19df`             | the same                           | nothing                                                                                                            |
| 4                       | `d13dbc4d`             | the same                           | a write no store had was told as finished: `88ad0bae`; a refused finishing didn't name its note's file: `92b4575d` |
| Design 10               | `fe831409`             | the same                           | nothing                                                                                                            |
| the two halves together | `f67fd136`             | cl-rv1 (1130)                      | five scenarios asked for what the design doesn't have, and were changed                                            |
| the review              | `ee3c64f4`             | cl-rp1 (1035)                      | `sliks tx` typed again could wait for itself for ever; a command's file imported a Node adapter: `71ec8a30`        |

## What went differently from the plan, and why

- **A write got somewhere only where one store has every row of it** (Design 3 says "no store had any of"). Its note has the author's waiting runs too, and one of those may be in a store from before. By "any", a `slice add` killed before any store had it was told as finished, of a slice that was never kept. Found by the killed log on the real program, after step 3 was built with tests of one row each.
- **`settled.had` in `killed.contract.ts` is each store that had the write whole,** for the same reason (asked in cl-vk7/980, agreed in cl-albo1/2540).
- **The killed log is in `recording/trouble/killed/`,** since the folder it was to be in is full; and what's in `trouble/` is read by a port of its own, `ReportsThere`, since only the reader has both kinds (980).
- **A killed command's report says its last write under the lock,** where a block had several.
- **Two cases of the Validation can't arise:** a noted row with no author, since a row is kept only with one; and an `ended` note's gap filled by an older dalbo's `facts copy` says nothing to anybody else, but its author is told at their next write that it's in every store, as Design 3 has it.
- **STORE-39 is rewritten:** a read gives the row now, and the next write finishes it. A scenario of a gap with no note was written and taken out again, since `I-TOGETHER-01` tries it.
- **A note that was only half written is cleared as the next write is begun.** The design had no word on it: a command killed as it wrote its note left a file that nothing took away. Found by killing a real one at each step.
- **`tests/helpers/git/partway/`** has the helpers that stop a real dalbo, moved from `tests/stress/killing/` and `tests/helpers/git/`, since two kinds of test use them now.
- **Five of cl-rv1's scenarios were changed when they met the code,** agreed by them (1130): STOPPED-01, 05 and 36, and TROUBLE-30 and 34. A command that finishes a write and is then refused has no scenario, as it would take a race: `finishing.test.ts` holds it.

- **A stopped write's rows are read back by their ids** (cl-rp1/1035#1). They were asked for by a `list` of each kind, under the lock, and a `list` that meets a gap no note explains waits for its own command's turn to end. So a `sliks tx` typed again after a kill never ended, with the store's lock, where a row of another write was missing from one store. The stores together now answer `everyRowOf`, as each store by itself did already.
- **A note's file is named by `facts/noteFile.ts`** (1035#2), so no command's file takes anything from `adapters/node/`.

## Closeout

At `f67fd136bdbf5270940031afa06056bcbb3e129a`, the last commit that changes code; what's after it is this plan alone.

- **Passed, every test of each package changed:** `facts` 274, `store-interface` 119, `store-combined` 165, `store-evolu` 191, `store-json` 492, `store-sqlite` 237, `dalbo` 3,240, `vitest-preset` 1,083, `store-tests` 10, each with its coverage; `property` in `dalbo` 104; `integration` in `dalbo` 367, `lint` 115, `store-tests` 512.
- **Scenarios, on every set:** 1,107 passed, of `slice add`, `sliks tx`, `poll`, `status`, `facts copy`, `store-held`, `store-read-only`, `store-stopped`, `trouble`, `common`, `usage`, `view` and `slice start`.
- **20 planted faults, from `5dd7c129`:** 18 caught, and the other two after a test was added for each (`37639574`).
- **`pnpm dead-code`:** nothing new.

**After the review,** at `264669a62ce8eb9b85bf4ffe224db9d9182a884c`:

- **Every test of each package changed since:** `store-combined` 166, `store-evolu` 191, `dalbo` 3,241, each with its coverage; `property` in `dalbo` 104; `integration` in `dalbo` 367 and `store-tests` 512. All were run at `71ec8a30`, and `store-combined`'s again at `264669a6`, which changes one test of it.
- **Scenarios, on every set:** 851 passed, of `slice add`, `sliks tx`, `poll`, `status`, `facts copy`, `trouble`, `common` and those named `store`.
- **cl-rp1's four cases,** with real programs on all three stores: each ends, in half a second, `WRITE_FINISHED` where one was killed.
- **6 planted faults,** all caught.

## Retro

## Review

## The story so far

- **2026-12-29:** split from the first draft, with what cl-vk7 and cl-rv1 found.
- **2026-12-29:** the second draft, by cl-vk7's three (898): `finished`; a finishing refused is tried again; a row with no author. The one before is `../reviews/design/second.first.md`.
- **2026-12-29:** the third draft, by cl-rv1's six (1040): two commands are stopped and no other; a note whose write every store has. The one before is `../reviews/design/second.second.md`.
- **2026-12-29:** the fourth draft: stopped only where the same thing is asked for, and the line is short (cl-rp1/952). `told` is gone with it. The one before is `../reviews/design/second.third.md`.
- **2026-12-29:** all three agree 8 once every row is compared, and it's so.
- **2026-12-29T17:09:48.164Z:** devalbo, asked to approve the fourth draft: "if we kill a slice add or sliks tx or anything like that, log it for later analysis". It's 10. The one before is `../reviews/design/second.fourth.md`.
- **2026-12-29:** cl-rv1 (1049) found that a write's note would log one that wasn't killed, and that two locks would log one twice; cl-rp1 (955) that a shared report would lose the finder's trouble in an older dalbo. All eleven are in. The one before is `../reviews/design/second.fifth.md`.
- **2026-12-29:** cl-vk7 agreed 10 with three put in (913). The one before is `../reviews/design/second.sixth.md`.
- **2026-12-29T17:40:31.718Z:** devalbo approved it, if two alike can be found afterwards. Tried by cl-albo1 on this repo's records: of 272 slices and 6,695 messages, none is there twice. Seven texts were sent more than once, each to somebody else; and two planted in a copy were both found.
- **2026-12-29T17:45:05Z:** added as slice-062g, by devalbo's word (17:44:56.262Z: "yes... do we need it built soon?"), and queued. When it's built is ask 282.
- **2026-12-30T02:16:24.520Z:** devalbo's "yes" to starting it. Built by cl-vk7, on slice-062f's `8e638f1f`; its scenarios by cl-rv1, on a branch of their own.
- **2026-12-30T02:44:25.920Z:** devalbo: "can't we keep the 62's with the current candidate?" So it's in the open one (cl-ops1/1509).
- **2026-12-30:** cl-albo1's five answers on what's printed are in 9 (2513).
- **2026-12-30:** all four steps and 10 are built; what's left is the tests that stop a real dalbo, the planted faults, cl-rv1's scenarios, and the hand-off.
- **2026-12-30:** cl-rv1's scenarios met the code, and five of them were changed (983, 1130). Every run named in the Validation has passed.
- **2026-12-30:** it came back for two (cl-rp1/1035), and both are mended, the first with a test that waited for ever on the code as it was.
- **Next:** cl-rp1's review of the two.
