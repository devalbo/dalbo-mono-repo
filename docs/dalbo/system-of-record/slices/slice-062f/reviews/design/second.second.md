# slice-062f: a write that was stopped between two stores is finished by the next one

Branch `slice-062f-stopped-write`. Decided by devalbo.

Affects: `packages/store-combined`; `packages/dalbo`: `src/adapters`, `src/commands/signed`, `src/recording`; `packages/store-interface`; `packages/store-evolu`

**State: the second draft of this part by itself, by cl-albo1, 2026-12-29, for cl-vk7, cl-rv1 and cl-rp1, and then devalbo.** It has cl-vk7's seven (891) and cl-rv1's seven (1036) on the draft before the split, but for what's the third part's. **It isn't added yet, and its number is to be read back.** Built after the move, slice-062f, and before the third part.

## Why this slice

A dalbo killed between two stores leaves them apart, so every command after it is refused, `STORE_PARITY`, till somebody types `facts copy`.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- The same day, of a write killed between two stores: "for 62d, we might have to accept that and maybe compensate somewhere else instead?".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

A write that was stopped is finished by the stores themselves, and whoever made it isn't led to make it twice.

## Done when

- [ ] **A write killed between two stores is finished by the stores themselves,** before the next write, and a line says so.
- [ ] **A store that's lost, or a fact that two of them hold differently, is still a person's to look at.**
- [ ] **Where only an author's own dalbo may finish it, in their Evolu database,** everybody else's commands go on meanwhile, with a line that says so.

## Design and contracts

Contract: [stoppedWrite.contract.ts](stoppedWrite.contract.ts).

### The subslices

This is one. A builder, a reviewer who isn't the builder, and somebody else for its scenarios.

### The design

1. **A write is noted before the first store has any of it.** A file for each in `unfinished/`, in the store's folder: the command, when, each row's kind, id and author, and the stores it's for. Not the rows: each store has a write whole or not at all. It's synced before the first store writes.
2. **A note is `going`, of a write under way; or, once it's been looked at under the lock, `ended` or `finished`.** `going` says nothing to whoever has no lock, since the write may be going well, and may yet be undone. `ended` says exactly which rows which store still lacks, and is trusted by anybody. `finished` says that somebody else finished it, and is there for its author alone; it explains no gap.
3. **Finishing is the first thing done once the folder's lock is had,** before `exclusive`'s body, and before SQLite's `BEGIN`: a write of its own, which stays though the command after it fails. So the command reads, and takes its next number, from stores that are whole.
   - Each noted row is asked for by its id in every store, and whichever lack it are given it, the JSON store first.
   - Then the note goes, where whoever finished it ran it. Finished by somebody else, it's written again as `finished`, till its author's next write; where an author's Evolu still lacks its rows, as `ended`.
   - A write that no store had any of leaves only a note, which goes with nothing said.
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
8. **The same command by the same author, right after, is stopped once.** Somebody runs `slice add --name second`, it's killed, and they run it again: today they're refused and find the first; finished with no word they'd have two slices. So where a command finishes a stopped one of its own name and author, it writes nothing of its own, says what's there now, and exits 2, `WRITE_FINISHED`. Typed again, it goes on.
   - **Whoever finished it.** With several clankers writing, the next to write is likelier somebody else: their write says its line, and the `finished` note stops its author's same command once. Any other command of its author's says the line and goes on, and takes the note away (cl-vk7/898).
   - **But for a command that makes nothing twice:** a poll's marks, and `slice start --in`, which looks at what's there and goes on from it. Each says so in its catalog entry.
   - _For devalbo to say yes to._
9. **What's said, on stderr,** the rows as `facts copy` names them. _To be tried on people before it's approved:_

   | When                                                                                                                     | What                                                                                                                                                            |
   | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | a write finished another's                                                                                               | `dalbo: cl-b's slice add, stopped at 16:21, is finished: sliceAdded slice-014`                                                                                  |
   | it was the same command, by the same author, whoever finished it                                                         | `dalbo: WRITE_FINISHED: your slice add, stopped at 16:21, is finished: sliceAdded slice-014`, then `nothing more was written: run it again if you want another` |
   | it waits for its author, in `poll`, `status` and the author's own commands alone, and only where the reading met the gap | `dalbo: cl-b's slice add, stopped at 16:21, isn't in evolu yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b`                         |
   | a read met one, under the lock                                                                                           | `dalbo: cl-b's slice add, stopped at 16:21, isn't in every store yet: the next write finishes it`                                                               |
   | a commit failed, or an undo did                                                                                          | `it's kept, and the next write puts it in sqlite too: don't run it again`, in place of today's advice                                                           |

### What it rests on

| It relies on                                        | The source says                                                                                                                              | Where                           | So                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| a file put in place by a rename is never half there | "rename() system call guarantees that an instance of new will always exist, even if the system should crash in the middle of the operation." | `man 2 rename`, macOS           | a note is there whole, or not there                            |
| a synced file is on the disk                        | only tried                                                                                                                                   | Node 26.15.1, `FileHandle.sync` | as the JSON store's journal does; a test stops after each step |

Nothing more is offered for this job, by our own three stores, at `6aed73c1`: none can hold a write of another's.

### What it changes, and what that reaches

- **Adds:** the notes, `WRITE_FINISHED`, and one question to a store, what it would refuse for good. **Reworks:** `writes.ts`, `looks.ts` and `shortReads.ts`. **Takes out:** the advice to run `facts copy` after a commit that failed.
- **A folder more in the store's, `unfinished/`,** and no row and no migration. It's left out of a backup, and nothing in git has it. No value a person typed is in it.
- **What people see changes:** the lines of 9, and `STORE_PARITY` after a kill, which goes.
- **The guide's pages, and their words:** `docs/guide/stores.md`: "A write that was stopped between two stores is finished by the next one, and you're told. If it was your own command that was stopped, look at what's there before you run it again."

## Implementation steps

1. A store's answer to what it would refuse for good; the notes, made and taken away.
2. Finishing, under the lock. 3. The reads. 4. What's said, and `WRITE_FINISHED`.

## Validation

- **Stopped at each step,** by a kill after each single file operation and each store's write, on each of the four sets: the next write finishes it, each store has the same rows, and one line is said. Stopped as it finishes: the next one does.
- **A read beside a write that's under way,** held between two stores: let finish, and refused. Neither says "stopped", and the second gives no row of it.
- **A reading of two kinds, with a finishing write put between them:** never a slice with no state.
- **Two at once, after a kill:** both write, the stopped one is finished once, neither is refused, and the two slices they add have two numbers.
- **The command after it fails:** what was finished stays finished.
- **Another author's gap in Evolu:** three commands of somebody else's go on, and none waits for the lock because of it; the author's next write ends it, and so does the `facts copy` that's named.
- **A row over Evolu's size:** refused with no store having any of it.
- **Killed, then somebody else writes, then its author types it again:** one slice, and its author is told.
- **The same command again:** stopped once, then goes on; another author's, or another command, isn't. A poll isn't, nor `slice start --in`.
- **An `ended` note whose gap an older dalbo's `facts copy` filled:** nothing is said of it, and the next write takes it away.
- **A finishing refused once, as by a full disk:** the command fails and names the file; the next one finishes it.
- **A noted row with no author,** from an import: finished in SQLite and the JSON store.
- **A power cut's order:** the note's removal lost, and SQLite's last commit lost with the note gone.
- **What isn't finished,** each of 7, a store lost with a note there among them.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `slice add`, `sliks tx`, `poll`, `status`, `facts copy`, `store-held`, `trouble` and `common`, on every set.

## Timings

A note costs 9 ms, the middle of 200, by a trial on this computer at a load of 9. `slice add`, `label` and `slices`, before and after, kept and shown.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from the first draft, with what cl-vk7 and cl-rv1 found.
- **2026-12-29:** the second draft, by cl-vk7's three (898): `finished`; a finishing refused is tried again; a row with no author. The one before is `../reviews/design/second.first.md`.
- **Next:** cl-vk7 looks at those, and cl-rv1 and cl-rp1 read it; the lines tried; then devalbo's approval, and the slice added.
