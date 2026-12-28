# slice-062: a good store is never called broken because it was being written

Branch `slice-062-good-store`. Decided by devalbo.

Affects: `packages/dalbo/src/facts/layout/migrations.ts`, its tests

**State: the second version,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `80977d22688749a30b45a6351312e2780a10a053`, with cl-rv1/817#1 and cl-ops1/1024#1 in it. slice-062, `aPOVht5b`. Ahead of slice-061. Its branch is cut when its build starts.

## Why this slice

A command that reads the store's list of migrations as another writes the file can be told `isn't a SQLite database`, and to `mv` the store aside (item 305). It's been on `main` since 2026-12-22, and failed slice-055d's candidate. cl-ops1 made it happen once in 7,111 reads (1017).

## Interview

- devalbo, 2026-12-28, "yes" to what done means, and: "do we know why it's possible for that error to occur?"
- **Why.** Every command first looks at which migrations the store has, and the look may leave nothing behind, so it can't open the file as SQLite does by default, which makes files beside it. With no `-wal` there, it's opened `immutable=1`: SQLite is promised that nobody will change the file, so it takes no lock and looks for no change. **The promise can be broken:** another dalbo that closes the store, or checkpoints, moves its `-wal` into the file a page at a time. The reader then has some pages from before and some from after. They don't fit together, and SQLite says `malformed`, as it should of such a file.
- **It was thought of, and half done:** the file and its `-wal` are stamped before the read and after, and a read they moved under is thrown away. But the second stamp is only reached where the read gave a list. One that throws goes past it.
- **Two more ways it goes wrong, found by the readers:**
  - **A list that's short, and believed** (cl-rv1/817#1). The way to read is chosen by the `-wal`'s size, and only then are the files stamped. A `-wal` that comes between the two is in both stamps, so the file is read without it and nothing looks wrong. cl-vk7 has it on `main` 5 times of 5: 2 rows of the 3 there. A store judged by that could be called older than it is.
  - **The advice to move the store aside, for a store in use** (cl-ops1/1024#1). Read-only (8) and can't-open (14) are what a store being opened and closed gives, and past the wait they're still `STORE_UNREADABLE`.

## Goal

dalbo says a store is broken only when it is.

## Done when

- [ ] **A good store is never called broken because it was being written.**
- [ ] **Its list is never short,** or it's read again.
- [ ] **One that's really broken is told at the first look,** as now.
- [ ] **Nobody's told to move a store aside while it's being written.**
- [ ] **A test makes it happen every time without the mend.**

## Design and contracts

### The subslices

This is one. A builder, another for its test, and a reviewer.

### The design

1. **The files are stamped first, and the way to read them is chosen from that stamp:** the file, its `-wal`, and whether there's a `-shm`. Nothing is looked at twice before the read. They're stamped again after it, whether it gave a list or threw.
2. **An error is believed only where the files stood still.** Moved: it's a read to be made again. Still: it's believed at once, whatever it is.
   - **Any error in reading, not SQLite's alone:** a row made of two halves is refused by our own schema, and that's the same fault. `StoreUnwritable` is thrown on, as now.
   - **A momentary error is tried again whether they moved or not,** as now, and a busy one still counts as a wait.
3. **All three ways are stamped,** the one by `readonly_shm` too, which has no stamps today. cl-rv1 made 140,046 reads that way and none went wrong, so it's for safety. **A list it gives is kept though the files moved,** as now: SQLite reads that one whole. The copy's stamps are of the file, not of the copy: a copy that's broken while the file stood still is a broken file.
4. **When the wait is out, whether they moved at any time in it says which refusal it is,** from the first stamp to the last, not in the last try alone:
   - **Moved, or the last try was busy:** the store is in use, `STORE_LOCKED`. Today it's `STORE_UNREADABLE`, with the advice to move it aside.
   - **Still for all of it:** as now. A folder that can't be written or a file that can't be opened is a real fault.
5. **No contract:** nothing exposed changes its type, and no word is new.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** `tryList`, `tried` and what `retried` is given for a try, which has to say whether the files moved; its tests with it. **Takes out:** nothing.
- **Crosses:** slice-033d1, whose `StoreLocked` carries who was seen holding: whichever lands second takes the other's. Here nobody was looked for, so it's "a dalbo that left no note", unless its note is there to be read. slice-060 reads this list for a run by no one, and gains by it.
- **The guide's pages, and their words:** none. `commands.md` lists the refusals and when each is given: `STORE_LOCKED` gains "or its files never stood still to be read".

## Implementation steps

1. The test, failing.
2. The mend.

## Validation

cl-vk7's `mid-read-by-cl-vk7.ts`, beside this, does each of the first three on real files, every time, with no hook in the source.

- **The file changed on purpose in the middle of a read,** so it's malformed: the next try gives the list. For each of the three ways. Fails without the mend.
- **The same, by a row our schema refuses.**
- **A `-wal` that comes between the first look and the read:** every row is given, by their count. Fails without the mend.
- **A file that's really broken, standing still,** in its header and in a page further in: told at the first try, by the count of tries.
- **Can't-open at each try, the files moving in the first alone:** `STORE_LOCKED` once the wait is out, by a stepped clock, and no `mv` in what's printed. **The same with them still:** unreadable, as now.
- **Files that never stand still:** `STORE_LOCKED`.
- **The test that found it,** "reads beside a process that writes, checkpoints, closes and opens without pause": stays. cl-ops1's trial, run again once, for as many reads as gave one: none.
- `pnpm check`.

## Timings

None: a few stats more a look, some hundredths of a ms.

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
- **Next:** cl-rp1's read, and yes to the two mends; devalbo's approval.
