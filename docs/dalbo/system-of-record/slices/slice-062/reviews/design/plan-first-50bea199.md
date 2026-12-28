# slice-062: a good store is never called broken because it was being written

Branch `slice-062-good-store`. Decided by devalbo.

Affects: `packages/dalbo/src/facts/layout/migrations.ts`, its tests

**State: the first version, for its readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `b88865925e03b0319a24fc75af69b17600cd131b`. slice-062, `aPOVht5b`. Ahead of slice-061. Its branch is cut when its build starts.

## Why this slice

A command that reads the store's list of migrations as another writes the file can be told `isn't a SQLite database`, and to `mv` the store aside (item 305). It's been on `main` since 2026-12-22, and failed slice-055d's candidate. cl-ops1 made it happen once in 7,111 reads (1017).

## Interview

- devalbo, 2026-12-28, "yes" to what done means, and: "do we know why it's possible for that error to occur?"
- **Why.** Every command first looks at which migrations the store has, and the look may leave nothing behind, so it can't open the file as SQLite does by default, which makes files beside it. With no `-wal` there, it's opened `immutable=1`: SQLite is promised that nobody will change the file, so it takes no lock and looks for no change. **The promise can be broken:** another dalbo that closes the store, or checkpoints, moves its `-wal` into the file a page at a time. The reader then has some pages from before and some from after. They don't fit together, and SQLite says `malformed`, as it should of such a file.
- **It was thought of, and half done:** the file and its `-wal` are stamped before the read and after, and a read they moved under is thrown away. But the second stamp is only reached where the read gave a list. One that throws goes past it.

## Goal

dalbo says a store is broken only when it is.

## Done when

- [ ] **A good store is never called broken because it was being written.**
- [ ] **One that's really broken is told at the first look,** as now.
- [ ] **Nobody's told to move a store aside while it's being written.**
- [ ] **A test makes it happen every time without the mend.**

## Design and contracts

### The subslices

This is one. A builder, another for its test, and a reviewer.

### The design

1. **An error is believed only where the files stood still.** The stamps are compared where the read throws too. Moved: it's a read to be made again, as one that gave a list is. Still: it's believed at once, whatever it is.
   - **A momentary error is as it is now,** tried again whether they moved or not, and a busy one is still counted as a wait.
   - **Any other error, not SQLite's alone:** a row made of two halves is refused by our own schema, and that's the same fault.
2. **All three ways of reading are stamped,** the one by `readonly_shm` too, which has no stamps today. There SQLite takes its locks, so it oughtn't happen, but nobody has shown that. A list it gives is kept though the files moved, as now: a `-wal` that grows is no fault, and SQLite reads it whole.
3. **Where they were still moving when the wait is out, the store is in use, and that's what's said:** `STORE_LOCKED`. Today it's `STORE_UNREADABLE`, "the files kept changing while they were read", with the same advice to move it aside.
4. **No contract:** nothing exposed changes its type, and no word is new.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** `tryList` and `tried`. **Takes out:** nothing.
- **Crosses:** slice-033d1, whose `StoreLocked` carries who was seen holding: whichever lands second takes the other's. Here nobody was looked for, so it's "a dalbo that left no note", unless its note is there to be read. slice-060 reads this list for a run by no one, and gains by it.
- **The guide's pages, and their words:** none. `commands.md` lists the refusals and when each is given: `STORE_LOCKED` gains "or its files never stood still to be read".

## Implementation steps

1. The test, failing.
2. The mend.

## Validation

- **The file changed on purpose in the middle of a read,** so it's malformed each time: the next try gives the list. For each of the three ways. Fails without the mend.
- **The same, by a row our schema refuses.**
- **A file that's really broken, standing still,** in its header and in a page further in: told at the first try, with no wait, by the count of tries.
- **Files that never stand still:** `STORE_LOCKED` once the wait is out, by a stepped clock, and no `mv` in what's printed.
- **A momentary error with the files still,** past the wait: as now.
- **The test that found it,** "reads beside a process that writes, checkpoints, closes and opens without pause": stays. cl-ops1's trial, run again once, for as many reads as gave one: none.
- `pnpm check`.

## Timings

None: two stats more where the `-wal` is read shared, some hundredths of a ms.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** seen by cl-rv1 (624), item 305. **2026-12-28:** its cause found and made to happen by cl-ops1 (1017); added by devalbo.
- **Next:** its readers; devalbo's approval.
