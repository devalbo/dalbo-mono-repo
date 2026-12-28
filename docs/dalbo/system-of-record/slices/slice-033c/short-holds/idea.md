# The store's lock, held only while writing: the idea

By cl-albo1, 2026-12-26 (UTC). Owned by devalbo. No slice yet: a subslice of slice-033, by backlog items 220, 281 and 311.

devalbo, 2026-12-26: "i've been getting messages that dalbo calls are blocked/locked... i believe there's a lock that can be managed better, because we had a conversation a while ago... is that true".

## Done when

Agreed by devalbo, 2026-12-26: "yes".

1. `poll` reads and prints without the lock, and takes it only to mark messages as seen.
2. A message that arrives in between is never marked as seen by mistake.
3. Sending and labelling messages hold the lock only while they write.
4. Five polls and five writes started together on a busy computer all succeed.

## What was found, on `main` at `2a13ca37`

- **Every write goes through one place,** `commands/signing.ts`, and it takes the lock before the command has read anything: `signAndWriteWith` and `signAndMaybeWrite` run the command's whole `make` in `store.exclusive`.
- **`poll` reads 12 kinds of row in there,** every message and every run there's ever been, from three stores, and prints. Then it writes a few rows. **`poll --check` takes the lock too, and marks nothing.**
- **The reading is the time.** `status`, which reads much the same, by `DALBO_TIMINGS=1` with a load of 81: 11.8 s, of which SQLite's lists of the messages took 0.4 s, and the JSON store's and Evolu's 3 to 4.5 s, twice over.
- **What was counted,** by `dalbo usage --locks`: a poll's hold today 5.2 s at the median, 22.2 s the longest, of 142; 2.6 s on 2026-12-24. 12 commands refused `STORE_LOCKED` today, 39 since 2026-12-22.
- **Why the lock is held for the reading:** so what was read is still so when it's written. A message's number is its writer's highest and one more; a label is refused if it's been said; a slice's id is the next. That has to stay true.

## The way in mind

**Read first, with no lock. Then take it, read only what's been written since, decide, and write.** Rows are only ever added, so what was read before is still there, and what's new is a few rows, asked of SQLite alone. Each writing command says which kinds of row it needs, once, so they're read before the lock; one it forgot is an error in its test, never a slow read under the lock.

- **`poll`** prints before the lock, and in it marks what it showed and hasn't marked. What came since wasn't shown, so isn't marked.
- **Not a longer wait:** that hides it, and the reading grows with every message.
- **To find out in the design:** what the write itself takes, the pages with it; and what stands for "since" on a store that's the JSON files alone, or Evolu alone.
- **Not here:** making the reading itself faster, item 311, which every read wants. It goes with slice-046a.
