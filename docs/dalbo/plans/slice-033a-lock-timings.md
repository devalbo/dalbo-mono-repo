# slice-033a: how long dalbo waits for its lock and holds it, shown and kept

Branch `slice-033a-lock-timings`. Built by clanker-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/brands`; `packages/dalbo`: facts, adapters, recording, commands

**State: approved** by cl-rp1 (msg 227, its findings written in) and devalbo, 2026-12-22: "yes, approve 33a and 33b with the 200 ms release". **Built, reconciled, and signed off by cl-rv1 at `a32c2b1c`** (msg 353). A subslice of slice-033, first of two. It branches from slice-033's branch once the build is reconciled there, and lands with it: "but we'll land 33 all at once" (devalbo, 2026-12-22). **It's slice-033a** (`uBTuQYd5`), added 2026-12-22.

## Why this slice

Nobody can see the lock. dalbo's timings leave it out by name (`timings.ts`: "its lock's wait is in none of them"), and a command's record has its whole time alone. On 2026-12-22 `pages render --check` held the shared store's lock for 57 s, and was found only because
cl-albo1 happened to be watching: every writer past ten seconds would have been told `STORE_LOCKED`, with nothing to say by whom.

## Interview

| When       | Asked                                                       | Answered, in their words                                               | Leads to                                                        |
| ---------- | ----------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| 2026-12-22 | (offered, as the checkpoint was designed)                   | "if we need to add ability to show/record lock timings, let's do that" | this slice                                                      |
| 2026-12-22 | (offered)                                                   | "this becomes part of analytics"                                       | kept as rows, and read by `usage`                               |
| 2026-12-22 | The page fix first by itself, two subslices, or all in one? | "As two subslices"                                                     | the lock's timings, then the checkpoint, the page fix inside it |
| 2026-12-22 | Which timings are kept?                                     | "Every command that locks (Recommended)"                               | Design 3                                                        |

## Goal

For any command that takes a lock, dalbo can say how long it waited and how long it held: at once, with `DALBO_TIMINGS=1`; and over time, by command and by agent, from what it kept.

## Done when

- [x] `DALBO_TIMINGS=1` gives a line for each lock's wait and hold, the folder's and SQLite's apart: a scenario.
  - _Held by:_ LOCKS-01, and the seams' T-TOLD.
- [x] A command that took a lock has its longest hold kept, and its wait added up, 0 where it had none, each naming its lock, readable in `usage --locks`: a scenario, on each store set.
  - _Held by:_ LOCKS-02 to 06, and 09a and 09b.
- [x] A store from before this slice is migrated, its rows all kept: a scenario.
  - _Held by:_ LOCKS-10; and the shared store's copy, 14,650 facts in each store the same after (cl-rp1 msg 260).
- [x] A command that took none adds no row: a scenario.
  - _Held by:_ LOCKS-07a to 07c.
- [x] A command refused `STORE_LOCKED` keeps how long it waited: a scenario.
  - _Held by:_ LOCKS-08a to 08c.
- [x] The catalog, the data page (`commands-run.md`), the README: in the build's commits.
  - _Held by:_ read against the build at the sign-off; the two on `records` are there, not on this branch.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.
  - _Open:_ cl-rp1's review for `main`. `pnpm check --force` passed at `2b168d3b`, 24 tasks, coverage's among them (cl-ops1 msg 260); after it, words alone.

## Design and contracts

1. **Measured where the lock is taken,** in `holdLock` and SQLite's hold, by a port given to them, `LockTimes`, beside the `LockWait` slice-033 gives: `waited(lock, ms)` and `held(lock, ms)`. No second place times it.
2. **Shown:** `folder lock wait`, `folder lock held`, `sqlite lock wait`, `sqlite lock held`, in `DALBO_TIMINGS`' lines.
3. **Kept as `measured` rows, for every command that takes a lock** (devalbo), a kind dalbo has and nothing writes yet: in `ms`, `aboutKind` `commandRan` and that run's id.
   - **The name says the lock** (cl-rp1's 14): `folder-lock-waited`, `folder-lock-longest-hold`, `sqlite-lock-waited`, `sqlite-lock-longest-hold`; and, when it was refused, `folder-lock-refused` or `sqlite-lock-refused` (cl-rp1's 26). A command may take a lock many times: its waits are added up, and its longest single hold is kept, since that's what refuses another.
   - **A wait of 0 is kept** (16) for a lock that was taken, so the median counts the runs that didn't wait.
   - **`measuredBy` gains a word, `dalbo`, which is a migration** (13): SQLite's table holds the list in a CHECK, so the table is made again, its rows kept. It's slice-033's one land that carries it, with a `facts migrate` sitting. Nobody else runs dalbo during it (item 204).
4. **The hold is known only once it's let go,** after the command's own write. So it waits in the pending file, as a read's record does, and goes in with that author's next write. **A run and its measures wait as one line** (15), and the run's id is worked out as they're written, so a scrub in between can't leave a measure naming no run. The pending file closes its own gap (item 202 b) while it's open.
5. **Read by `dalbo usage --locks`** (proposed): a line a command, its runs that took the lock, the median and the longest wait and hold, and how many were refused; `--agent` and `--since` as now. It reads the pending file with the store, as `usage` does, so the hold of one who never writes again shows too.
6. **Not here:** who held the lock while another waited; the longest holds beside the refusals' times answer most of it.
7. **Words and branded values, one definition both ways** (amended 2026-12-22; devalbo: "ideally, these converters might already be part of library or factories just by virtue of how they were constructed as branded types", "put these improvements/fixes in with the slice"): `packages/brands` gains `wordOf`, `withUnit`, `orNone`, `sentence` and `tableRow`, and the contract's stubs are made with them. slice-033's own steps aren't rewritten to it.

## Implementation steps

0. The contract's stubs applied, with `packages/brands/src/words.ts`.
1. The port, and `DALBO_TIMINGS`' lines.
2. The migration, by `drizzle-kit generate`; the rows, the pending file taking them, and its gap closed.
3. `usage --locks`: its catalog entry, its parser, its scenarios.
4. The docs; `pnpm check`; the hand-off.

## Validation

The scenarios above; the numbers with a stepped clock, in the unit tests. slice-033's `Given another dalbo holds …` steps make a wait on purpose.

## Timings

A write alone, before and after: it adds up to six rows to that author's next write.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1, after devalbo's "let's do that".
- **2026-12-22:** Interviewed; the answers are rows above, and the design says what they decided.
- **2026-12-22:** Reviewed by cl-rp1 (msg 227), approved once 13 and 14 were written in: both are, with 15 and 16.
- **2026-12-22:** Approved by devalbo.
- **2026-12-22:** Its contract reviewed by cl-rp1, cl-vk7 and cl-rv1; what they asked for is written in.
- **2026-12-22:** built by cl-vk7, its checks by cl-rv1; reconciled by cl-ops1, signed off by cl-rv1 at `a32c2b1c`. "Done when" ticked by cl-albo1.
- **Next:** lands with slice-033.
