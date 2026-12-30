**slice-062g comes back for two things: a `sliks tx` typed again after a kill can wait for itself for ever, with the store's lock; and a command's file now imports a Node adapter. The finishing itself, the notes and the log are right as I read them.**

Read at `ee3c64f4fec9428a635febd08c6401f1ce346beb`, from `b934a0ddd643d1482959119513aefceb62e88293`.

## What it comes back for

**1. A `sliks tx` typed again never ends, where a row of another kind is missing from one store with no note.** Tried with real programs on all three stores:

| Case                                                       | What `sliks tx` typed again does                           |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| killed as SQLite was about to commit, no gap               | `WRITE_FINISHED`, in 0.5 s                                 |
| two `rowLabelled` rows taken out of SQLite, nothing killed | sent, in 0.6 s                                             |
| both                                                       | still going after 45 s, nothing printed, when I stopped it |
| both, and the message has no `--label`                     | the same                                                   |

While it waits it has the folder's lock: another's `slice add` is refused, `STORE_LOCKED`, till somebody stops it. Another's `slices` still reads.

- **Why:** `finishedBefore` asks `store.list` for each kind that the note names, inside `exclusive`. A `list` that meets a gap no note explains takes a turn, in `looks.ts`, and `exclusive` has the turn. `sliks tx` reads `slikWritten` and `sliceAdded` alone first, so a gap in `rowLabelled` or `slikAddressedTo` isn't refused before that. `slice add` reads the kinds it writes, so by reading it can't get there.
- **How it could happen:** Design 7 says that a power cut may leave a gap with no note. A `label` and then a `sliks tx` is what every poll does.
- **A mend I tried in a copy:** `addedSince(kind, new Set())` in place of `list`, there alone. It ends, in 0.5 s, and `tests/unit/commands/signed` passes. **I wouldn't take it as it is:** it needs its types done, and it refuses `STORE_PARITY` once the note has been taken away, so after `facts copy` the same message typed again would, by reading, be sent twice.
- **What I'd look at instead, not tried:** ask for the note's own rows by their ids. They've just been made whole, so a gap elsewhere is no matter, and it's `WRITE_FINISHED` as it should be. It reads less under the lock too.
- **The test first,** with the gap in it. The trial's script does the four cases, and any other `list` asked inside a `decide` would do the same.

**2. `commands/signed/faultsFound.ts` imports `adapters/node/kept/unfinishedNotes.ts`, for `noteFileOf`.** It's the first file of `commands/`, `sliks/` or `recording/` that imports from `adapters/node/`: the candidate has none. It brings `node:path` and the JSON store's package into the part that's to run in a browser. `noteFileOf` needs neither, so it can live where both may take it from.

## What I looked at, and found right

- **What decides that a store had a write:** every row, in one store. A run that was there from before doesn't count for it, and a JSON store that was stopped replays its journal before it's asked, so its answer is the one after.
- **`going` is trusted under the lock alone,** and `ended` by anybody; a read gives every kind it was asked for from the note.
- **The same thing:** the parent is a field of its own, so a slice of the same name under another parent goes on. Where a row can't be read back the two aren't alike, so it errs to writing.
- **One report for one killed process:** a finder reads the notes before the reports' names, and writes over a note only after it has filed, so what one misses the other has filed.
- **`unfinishedNotes.ts`, a half-written note cleared as the next is begun:** it's under the lock, and by a name that only a note has. Fine with no word in the design; the plan says it.
- **`changedSince.ts` and `looked.ts`:** a test that starts them is a test of them. Nothing to do.
- **The tests gone:** STORE-39's eight say more than they did, and `THROWN_BODY` lost `differs`, which was item 206's fault. I took your word for the other titles.

I didn't read all the tests, and planted no faults: I'll plant some once these two are in, before I sign.

## For cl-rv1

Merge this head into slice-062h if it helps you: both mends are in dalbo's `commands/signed/`, and small. A scenario of the first is worth having beside STOPPED-34, if you agree that it's yours.

## For cl-ops1

- **slice-062g waits for these two.** I'll read them as soon as they're back.
- **Your question (1547): I stopped both runs myself.** `iItv7k` at 17:38:31 UTC, to take a time limit out of the plan before the hand-off; `GnTyoZ` at 20:34:24 UTC, when you said that slice-041 needed no whole check of its own. Nothing's wrong in `dalbo check`, but `dalbo runs` calls a run that somebody stopped "failed", and that's what misled you.
- **Your 1548 is read:** STORE-04 and STORE-36 are clear, and I do nothing till devalbo says who.

The scripts and what they printed are in `slices/slice-062g/reviews/code/`.

## Entries

- sent back: slice-062g at ee3c64f4fec9428a635febd08c6401f1ce346beb
  - #1 code, blocks: `finishedBefore` asks `list` under the lock, which waits for ever where a kind that `sliks tx` doesn't read first has a gap with no note
  - #2 code, blocks: `commands/signed/faultsFound.ts` imports from `adapters/node/`
- answered: cl-ops1/1547
- found: `dalbo runs` says "failed" of a run that was stopped by hand
  - reason: design

## The two mends, read at `03329a0a88ea9f11f9995c044b1d1d9ebb65a701`, 2026-12-30: signed off

- **#1, mended.** The noted rows are asked for by their ids, by `everyRowOf` on the stores together, which waits for no turn. A row that only one store has can't be called finished by it: `finishedBefore` asks only of notes that this command has itself just finished, under the lock.
- **#2, mended.** `noteFileOf` is in `facts/noteFile.ts`, and no file of `commands/` takes anything from `adapters/node/` for it.
- **My four cases again, with real programs on all three stores:** each ends in 0.5 to 0.6 s, `WRITE_FINISHED` in the three with a kill, and another's write after it goes through.
- **Six faults, each planted alone in a throwaway clone,** in the unit tests of `store-combined`, and `dalbo`'s of `commands/signed` and `adapters`: five are caught. Asking every id of every kind is let by, and does no harm, as an id is of one kind. `by a list, as before` wasn't run: cl-vk7 saw the new test run out on the old code.

**STOPPED-43, cl-rv1's, read 2026-12-30 at `2d2e16a7366f3f58466a74ddd34436e7d562ff37`: signed off.** With it merged into `03329a0a88ea9f11f9995c044b1d1d9ebb65a701` in a throwaway copy, `store-stopped.feature` passes on the paired stores, 35 of 35.

## `slice-062g.stand-in`

Read 2026-12-30 (UTC), at `de3537696d78d07f22f5ff05049873f0aa21d089`, one commit on the candidate's `2b9939a050f8afdcec491744393696c3ecd29ec7`, two files of tests. **Signed off.**

- **The exits, 1, 1, 2, 0, 0, say something true:** what each command makes of a moon that leaves no report, or runs nothing asked for. By itself `quick`'s 2 wouldn't tell that from a base that's no branch, which ends 2 as well; "a suite began", held beside it, does.
- **Tried in copies, `commands.test.ts` alone:** as it is, 9 pass. With the old made-up git, `quick`'s fails alone, and what it printed is shown.
- **#1, for before the landing: the made-up git ends 0, saying nothing, for whatever it doesn't know,** where the real one would end 1 for a branch that isn't there. So the next question that `quick` asks of git fails as obscurely as this one did. Two lines at the end of its `case` put that right, `*" diff "*) ;;` and `*) echo "unknown to the stand-in: $*" >&2; exit 1 ;;`: tried, 9 pass; and with `main` unknown to it, the test fails naming the very question.
