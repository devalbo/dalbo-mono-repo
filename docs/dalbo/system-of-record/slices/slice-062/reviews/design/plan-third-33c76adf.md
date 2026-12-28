# slice-062: a good store is never called broken because it was being written

Branch `slice-062-good-store`. Decided by devalbo.

Affects: `packages/dalbo/src/facts/layout/migrations.ts`, its tests

**State: the third version, for its readers, its contract to come once they agree its shape,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `80977d22688749a30b45a6351312e2780a10a053`. slice-062, `aPOVht5b`. Ahead of slice-061. Its branch is cut when its build starts.

## Why this slice

A command that reads the store's version as another writes the file can be told `isn't a SQLite database`, and to `mv` the store aside (item 305), or be given a list that's short and believe it (cl-rv1/817#1; cl-vk7 has it on `main` 5 times of 5). It's been on `main` since 2026-12-22, and failed slice-055d's candidate.

## Interview

- devalbo, 2026-12-28: "do we know why it's possible for that error to occur?"; of the mend of it, "i guess i'm wondering why we need to be reading version at all"; and to this, "i think so".
- **Why it occurs.** The look at the version may change nothing in the folder, so it doesn't open the file as SQLite does by default. It promises SQLite that nobody will write it, and another dalbo does.
- **Why the version is wanted:** many dalbos, of many versions, share one store. One that doesn't know the store's version has to stop before it writes.
- **Why it was read from the file:** where SQLite's list and the config disagree, the list is right (slice-003a2c, Design 1). But the config has SQLite's version as well, written last and whole, and it's all that Evolu's and the JSON store's have.
- **Tried by cl-albo1,** 40 s on a throwaway file, one process writing, checkpointing, closing and opening without pause, 30,720 writes. `ordinary-read/`, beside this.

  | The list read           | Reads   | Right   | Short | Error 11 |
  | ----------------------- | ------- | ------- | ----- | -------- |
  | the ordinary way        | 219,043 | 219,043 | 0     | 0        |
  | `immutable=1`, no stamp | 289,377 | 287,503 | 348   | 1,526    |

## Goal

dalbo says a store is broken only when it is, since it never reads one without SQLite's locks.

## Done when

- [ ] **A good store is never called broken because it was being written,** and its list is never short.
- [ ] **One that's really broken is told,** by the first command that opens it.
- [ ] **A dalbo older or newer than the store is refused before it writes,** as now.
- [ ] **Nothing opens SQLite's file by `immutable=1`, `readonly_shm` or a copy to learn its version,** and the code that did is gone.

## Design and contracts

### The subslices

This is one. A builder, another for its tests, and a reviewer.

### The design

1. **Before a store is opened, its version is the config's, for all three alike.** The look reads `dalbo-store.json` and whether each store's files are there. It opens no store, so a refusal leaves the folder as it was.
2. **As SQLite's store is opened, its own list is held to this dalbo's,** on the connection just opened, before anything else is read or written. The same: on. Otherwise it's closed and refused, in the words there are:

   | The file's list           | How it comes about                         | Refused as                            |
   | ------------------------- | ------------------------------------------ | ------------------------------------- |
   | shorter than this dalbo's | an old file put back, its config not       | `STORE_OLDER`                         |
   | longer, or another's      | a newer dalbo brought it up since the look | `STORE_DIVERGED`                      |
   | can't be read             | a broken file, or not SQLite's             | `STORE_UNREADABLE`, naming the backup |

3. **`facts migrate` and `init` ask the file, not the config.** They're what puts the two right, and each holds the folder's lock. They read the list by an ordinary connection:
   - **Stopped after the migrations and before the config:** the config says older, `facts migrate` finds none to add, and writes the config.
   - **An old file put back:** the config says current, and `facts migrate` brings the file up all the same.
   - **No config, and a file:** `init` judges it, as now.
4. **`facts import` asks only whether anything's there.** So does the message boxes' read, which wants the config alone and takes `configOf`.
5. **Taken out:** `tryList`, `listOfCopy`, the stamps, the momentary errors' tries, and their tests. Waiting for SQLite's lock is as any open's.
6. **Its contract,** to come: what the open throws where the lists differ, and the port by which 3 reads a list. A migration's name and hash move to `dalbo-facts`, since a store's package and `dalbo` both need them.

### What it changes, and what that reaches

- **Adds:** a query at each open of SQLite's store. **Reworks:** the look, `judge`, the open, `facts migrate`, `init`. **Takes out:** most of `migrations.ts`, and an open of the file before each command.
- **Crosses:** slice-033d1, whose holder is told for the look's wait, which goes. slice-060, whose reads for no one say what an open does: this one's query is in it. slice-063's list is shorter by what goes.
- **The guide's pages, and their words:** `commands.md`, where it says when each refusal is given; to be written with the contract.

## Implementation steps

1. The test, failing.
2. The mend.

## Validation

- **Each row of Design 2's table,** by a real file: refused, and the file's rows and list as they were.
- **Each of Design 3's three,** by a stop made at that point.
- **A process that writes, checkpoints, closes and opens without pause, and commands beside it:** none refused, for as many reads as gave one before (cl-ops1's trial).
- **cl-vk7's `mid-read-by-cl-vk7.ts`:** has nothing left to catch, and is run once to show it.
- **Refused by the config, the folder is byte for byte as it was.**
- `pnpm check`.

## Timings

One open of the file fewer a command. Said at the hand-off, by `DALBO_TIMINGS`, before and after.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** seen by cl-rv1 (624), item 305. **2026-12-28:** its cause found and made to happen by cl-ops1 (1017); added by devalbo.
- **2026-12-28, the second version:** the stamp before the choice (cl-rv1), whether they moved in the whole wait (cl-ops1), and cl-vk7's way to make each happen. The first is `reviews/design/plan-first-50bea199.md`.
- **2026-12-28, the third version:** devalbo asked why the version is read at all, so the way of reading goes, in place of its mend. The second is `reviews/design/plan-second-04ddc609.md`.
- **Next:** its readers; the contract; devalbo's approval.
