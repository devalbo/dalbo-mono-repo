# slice-033d1: one that's refused a lock says who had it

Branch `slice-033d1-holder`. Decided by devalbo.

Affects: `packages/facts/src/stores/` (the locks), `packages/store-sqlite/src/`, the adapters; the stress cases

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 156), its changed words too, "yes" (ask 157), by cl-albo1, up to date with `main` at `b88865925e03b0319a24fc75af69b17600cd131b`, slice-033c in it. It's the first step of slice-033d's second version, which all four read, cut out to land by itself (cl-ops1/1005, cl-rv1/800), with what they sent back on it.

## Why this slice

A clanker that's refused the lock is told "another dalbo", and no more. All four have run the command again and never learned whose it was.

## Interview

- devalbo, 2026-12-27: "how hard would it be to assign blame to the lock holding dalbo?"
- devalbo, 2026-12-28, by cl-ops1: "we now need to get the followon changes for 33c underway".
- The rest is slice-033d's.

## Goal

Whoever is refused knows whose command to look at.

## Done when

- [x] **One that's refused a lock says who had it:** the clanker and the command, or how many there were and the longest. _Shown by:_ `heldBy.test.ts`, the words; `looks.test.ts`, what a wait sees; `whoHadSqlite.test.ts`, on a real SQLite store with real notes; and `turns.test.ts`, SQLite's wait.
- [x] **Nobody's blamed for a lock they didn't have,** and where nobody can be named it says why. _Shown by:_ `holderNotes.test.ts`, "nobody to be named" and "one that waits for SQLite's"; `whoHadSqlite.test.ts`, the two locks and the three; and `heldBy.test.ts`, "nobody seen".
- [x] **A hold is no more than 10 ms longer for it.**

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

- **A hold:** 0.9 ms longer, 1.17 ms against 0.29 for one with nothing in it, load 32.
- **A whole `slice add` on three stores,** ten of each, turn about, load 31: 528 ms (447 to 1062) against 515 (423 to 645).

## Verification record

| Step                                                                                 | Commit     | Verified by          | Came back                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------ | ---------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 and 2, the notes and the waits                                                     | `4ec1b54a` | cl-rv1, its builder  | the static checks passed; so did the unit tests there were, of dalbo (2,429), `store-sqlite` (180) and `facts` (199), 34 of `store-held.feature`'s and 50 integration tests, load 42 to 68; coverage is short on the new code alone, which cl-vk7's checks are for                                                                                                           |
| `main` with slice-055d in, the times rounded, and no plain types in the files edited | `3934d54d` | cl-rv1, its builder  | the static checks that a source or a list can fail passed; the unit tests of dalbo (2,429), `store-sqlite` (180) and `facts` (199), `store-held.feature`'s 34 and 50 integration tests pass, load 76 to 147; coverage is short on the new code alone: `heldBy.ts`, `watching.ts` and `storeLocked.ts`, `holderNotes.ts`, `thisCommand.ts`, and one line of `transactions.ts` |
| slice-055e in too                                                                    | `533da373` | cl-rv1, its builder  | every static check but `commit-messages`; the unit tests of dalbo (2,429), `store-sqlite` (180) and `facts` (199), load 30 just after. On `a4205406`, the build before that merge, by hand: two real dalbos on a SQLite store and on a JSON one, the one refused naming the other                                                                                            |
| the checks, `79840ee7`, with that build                                              | `533da373` | cl-vk7, their writer | the unit tests of `facts` (224), `store-sqlite` (185) and dalbo (2,457), coverage at 100%, and the static checks (cl-vk7/703). 18 faults planted in `3934d54d`, all caught (cl-vk7/701)                                                                                                                                                                                      |
| the two joined                                                                       | `3c28f645` | cl-ops1              | every static check (cl-ops1/1045); no unit test run there, nor a whole check, which is its candidate's                                                                                                                                                                                                                                                                       |
| reviewed                                                                             | `3c28f645` | cl-rp1               | yes, once this page is finished and STRESS-06 has passed (cl-rp1/779); it ran nothing                                                                                                                                                                                                                                                                                        |
| STRESS-06, 20 tries on each of its two sets of stores                                | `be90ef51` | cl-rv1, its builder  | passed: none of the 40 failed. On SQLite 1 m 54 s, load 80 to 139, the longest wait 339 ms and the longest hold 161 ms; on all the stores together 7 m 17 s, load 139 to 199, 1,103 ms and 581 ms. 10 dalbos at once; no suite ran beside it                                                                                                                                 |

## What went differently from the plan, and why

- **The first try of SQLite's lock waits for nothing,** then come the turns of 200 ms. With a first turn of 200 ms, a lock held all along was said as "for at least 3.1 s", since the first look came after it.
- **The notes are given by the folder they're in** (`HolderNaming.notesIn`), where the contract's first draft named one place for all: a store's folder isn't known until it's opened.
- **`STORE_LOCKED` has a line of its own for it,** `who had it: …`, under the one there was, so what that says is unchanged but for the new line; the tests and the feature that hold its words were given it.
- **No test was taken out, and none is weaker.**
- **Where the longest of several holds was found by the folder's note,** its words end the same way as one's: ", by the folder's lock, or a dalbo that left no note". Of one alone no time is said, since how long it had the folder's isn't how long it had SQLite's.
- **cl-albo1 agreed to both of those,** where the contract is silent (1857): no time for one found by the folder's note, and the same words for the longest of several.
- **The times are rounded so that what's said is true** (cl-vk7/696): down for "at least", up for "none seen for more than". Rounded to the nearest, a hold of 6.27 s was said as "at least 6.3 s".
- **Three listed files it edits had 18 plain types left** (cl-ops1/1032): `migrations.ts`, `make.ts` and `sqliteFile.ts` have none now, their rows off, and `sqliteFile.test.ts` with them. SQLite's result codes and what tells busy moved to `store-sqlite/src/reason.ts`. The same tests, none weaker.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** cut out of slice-033d's third version.
- **2026-12-28 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** changed after the approval, for devalbo's yes (ask 157): Design 3's words, and `who` says which lock the note was beside.
- **2026-12-28 (UTC):** started, and built by cl-rv1; its checks are cl-vk7's.
- **2026-12-28 (UTC):** its build handed to cl-ops1, cl-vk7 and cl-rp1.
- **2026-12-28:** STRESS-06's 20 tries pass on both sets of stores, so cl-rp1's yes stands.
- **Next:** the candidate, with its whole `pnpm check`, by cl-ops1.
