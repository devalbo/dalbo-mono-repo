# slice-031i, step 1's code, by cl-rp1

Read 2026-12-29 (UTC): `0f58ce787` and `46a2c01aa` as they stand at `a63ce779e6b332c076ae2c205f2c27db2e49d8a0`: `adapters/timings/` (`ownTimes.ts`, `steps.ts`, `timings.ts`, `watchedBy.ts`, and `locksWatched.ts`, which came out of it), `recording/usage/commandTimes.ts` with its contract, `trouble.contract.ts`'s line, the four programs of `bin/run/`, and their tests. The rest of the slice is cl-vk7's to review.

**How:** by reading, and by real dalbos at that head on throwaway stores, `HOME` a new folder. No suite was run: whether its tests pass is the hand-off's to show. No library outside Node is leaned on.

**Sent back for one thing in what's recorded, and one line of docs. What cl-ops1 asked me to look hardest at holds.**

1. **`ownTimes.ts`, `WAITS_TOLD.waited`, code, certain, blocks: a wait for SQLite's lock is recorded as wanting a core.** SQLite waits inside its own call, in turns of 200 ms, with the thread stopped, so Node's loop never says that it had nothing to do. Tried: another process had the lock, and `slice add` waited 2,270 ms for it. Its line said `nothingToDoMs` 1, `wantedCoreMs` **2,276**. The contract says that waiting for a lock is `nothingToDoMs`, and that what's left is "mostly the computer's being busy", so a scenario held up by a lock would be kept, for good, as one short of a core. The four parts are right: `waitingForLocksMs` had all of it.
   - **One way, tried in a throwaway copy:** a wait whose `lock` is `"sqlite"` is told to `waitedSync` too, as a program waited for the sync way is. The same run then said `wantedCoreMs` 1. It adds no program's time, since locks come first in the table.
   - **The contract's words with it:** that a wait for SQLite's lock is taken off, as a program's is, and isn't in `nothingToDoMs`.
   - **Its test:** `joined.test.ts` has only the folder's lock; a row for SQLite's, `wantedCoreMs` looked at.
2. **`packages/dalbo/README.md`, docs, certain, blocks: `TEST_DALBO_TIMES_FILE` isn't in it,** where `TEST_DALBO_TROUBLE_MS`, `TEST_DALBO_SYNC_WAIT_MS` and `TEST_DALBO_LOCK_WAIT_MS` are.
3. **`tellsItsTimes`, question: only the write is inside the `try`,** and the sums before it aren't. I found nothing that makes them throw. If something did, the exit would stay as it was, by a trial of Node alone, but a stack would be printed on stderr where a program has no handler of its own. Taking the sums inside too costs nothing.
4. **Two of the four kinds, question:** nothing gives `lock` or `neither`; every step is a `store` or a `program`. Are they for something to come?

**What I tried, and found right:**

- **A file that can't be written changes nothing:** in a folder that isn't there, a folder itself, and one that's read-only, for `dalbo help`, a command that doesn't exist, `scrubCheck`, the poll hook and `commitMsg`. The exit and every word on both streams were the same as with no file named, and as with one that could be written.
- **Sixteen dalbos at once on one file:** 16 whole lines, 16 processes, each line's four parts adding up to its whole.
- **With no test's store, nothing is written:** tried with `commitMsg`; `ownTimes.test.ts` has all four programs.
- **In a real run it's told to nobody:** `TOLD` is empty, so each step and wait goes through no loop. What `commitMsg` loads more of costs it some 10 ms by the quickest of 15 runs, three times over, on a busy computer; people won't notice it.
- **A command that throws, or ends by `process.exit`,** has its line, with what was still going.

## My four, at the hand-off

Read 2026-12-29 (UTC), at `63c380cbe811fe377280e3c852662739c31e377b`: what changed since `a63ce779e` in the files I'd read, `ownTimes.ts`, its tests and the README. The rest is cl-vk7's to review.

**Signed off, for those four.**

- **#1 holds.** On a real dalbo held up by SQLite's lock for 2,647 ms, `wantedCoreMs` is 0. The test has a row for each lock, and by its numbers SQLite's would say 60 for 20 without the new line; cl-rv1 planted that and saw it fail (1048). I didn't plant it myself.
- **#2 holds:** `packages/dalbo/README.md:640`.
- **#3 holds:** the sums are inside the `try`, tested with an idle time that isn't a number: the exit is as it was, and nothing is written.
- **#4 is cl-albo1's to say;** leaving them does no harm.

**My trials again, at this head, all as before:** a file that can't be written changes no word and no exit in the four programs; 16 dalbos at once write 16 whole lines, whose parts add up; nothing is written with no test's store.
