# slice-033d1: one that's refused a lock says who had it

Branch `slice-033d1-holder`. Decided by devalbo.

Affects: `packages/facts/src/stores/` (the locks), `packages/store-sqlite/src/`, the adapters; the stress cases

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 156), and "yes" again to Design 3's words as changed (ask 157), by cl-albo1, up to date with `main` at `b88865925e03b0319a24fc75af69b17600cd131b`, slice-033c in it. It's the first step of slice-033d's second version, which all four read, cut out to land by itself (cl-ops1/1005, cl-rv1/800), with what they sent back on it.

## Why this slice

A clanker that's refused the lock is told "another dalbo", and no more. All four have run the command again and never learned whose it was.

## Interview

- devalbo, 2026-12-27: "how hard would it be to assign blame to the lock holding dalbo?"
- devalbo, 2026-12-28, by cl-ops1: "we now need to get the followon changes for 33c underway".
- The rest is slice-033d's.

## Goal

Whoever is refused knows whose command to look at.

## Done when

- [ ] **One that's refused a lock says who had it:** the clanker and the command, or how many there were and the longest.
- [ ] **Nobody's blamed for a lock they didn't have,** and where nobody can be named it says why.
- [ ] **A hold is no more than 10 ms longer for it.**

## Design and contracts

### The subslices

This is one, a part of slice-033d. A builder, another for its tests, and a reviewer.

### The design

1. **The holder writes a note beside the lock,** once it has it, and removes it before it lets go: the process, the clanker, the command's name, since when. **It's a note and never the lock.** One whose process has gone names nobody.
   - **SQLite's is written only where the folder's isn't held round it,** so a send on three stores writes two notes and not three (cl-rv1/793#2). So one that waits for SQLite's and finds no note there looks at the folder's (cl-rp1/764), and never takes its own for another's.
   - **It isn't flushed:** it's only for those there now, and a flush is 5 ms, twice a hold.
2. **One that waits looks at the note every 200 ms** and keeps each hold it saw, so one long hold and seven short ones are told apart.
   - **SQLite's own wait is made of the same turns:** `BEGIN IMMEDIATE` waits 200 ms, the note's looked at, and it's begun again till the 10 s are out. A `BEGIN` that's refused has started nothing.
   - **SQLite's wait is the connection's, so it's put back to the whole 10 s once the `BEGIN` is had or given up.** Else the next statement would be refused in 200 ms (cl-rv1/800, tried).
   - A migration's wait isn't async, and looks once, as it's refused.
3. **What `STORE_LOCKED` says,** on a line of its own begun `who had it:`. A hold is looked at every 200 ms, so each is longer than it was seen, and the words say so (cl-rv1/812):
   - "cl-rp1's `sliks tx`, for all of it", or "for at least 6.2 s";
   - "cl-rp1's `sliks tx`, at least 3 times, none seen for more than 1.4 s";
   - "at least 7 dalbos, none seen for more than 1.4 s, the longest cl-rp1's `sliks tx`";
   - "a dalbo run by nobody named, its `usage`";
   - "a dalbo that left no note", as one on older code leaves none;
   - **"cl-rp1's `sliks tx`, by the folder's lock, or a dalbo that left no note",** where one waits for SQLite's and found only the folder's note. Its holder mostly has both, but may be waiting for SQLite's too, so it isn't said for certain (cl-rp1/767).
4. **A note that can't be written or read changes nothing:** the command goes on.
5. **Nothing's added to a store,** so an older dalbo and a newer one share it as they do.
6. **Node's part, the notes' files, is in an adapter.**
7. **The contract:** [holder.contract.ts](holder.contract.ts).

### What it changes, and what that reaches

- **Adds:** the notes, by a port. **Reworks:** `holdLock` and SQLite's wait; `StoreLocked`'s words. **Takes out:** nothing.
- **Crosses:** slice-060, whose run by no one takes no lock and so leaves no note, and says who had it all the same.
- **The guide's pages, and their words:** `stores.md`, under holding the store: "**One that's refused says who had it,** by a note the holder leaves beside the lock (slice-033d1)." `building.md`: "**Go by the exit code, not by a word in the output:** a message's text can have `STORE_LOCKED` in it."

## Implementation steps

1. The notes, written and removed round each lock.
2. The waits in turns, and who's named.

## Validation

- **On each kind of store:** one long hold; several short; two holds by one process; a holder with no clanker.
- **Two locks and two holders:** each wait names who had the one waited for. One that waits for SQLite's alone, while another has both, names it. One that holds the folder's as it waits for SQLite's never names itself. **And three:** one has the folder's and waits for SQLite's, which one with no note has; a third that waits for SQLite's too isn't told it's surely the first.
- **No note:** a process that's gone; a note that can't be read; one that can't be written; a holder on older code. The command goes on, and the words say none was left.
- **A statement after a `BEGIN` that waited, and after one that was refused,** has its 10 s.
- **None of a command's words in a note.**
- **What it costs,** with it and without, turn about.
- **STRESS-06, 20 tries, before it lands:** two file writes more are in each hold, and the daily would find it only once everyone runs it.
- `pnpm check`.

## Timings

A hold and a whole command, before and after, by medians of ten.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** cut out of slice-033d's third version.
- **2026-12-28 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** added and started. **Changed after the approval, and approved again by devalbo, "yes"** (ask 157), by what cl-rp1 (767) and cl-rv1 (809, 812) found as it was built: Design 3's words, and `who` says which lock the note was beside.
- **Next:** its tests, its review, its landing.
