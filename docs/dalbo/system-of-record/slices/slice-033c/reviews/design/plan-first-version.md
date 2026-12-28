# slice-033c: the store's lock is held only while writing

Branch `slice-033c-short-holds`. Decided by devalbo.

Affects: `packages/facts` (the store's interface); `packages/store-sqlite`, `store-json`, `store-evolu`; `packages/dalbo`, every command that writes; the stress cases

**State: the first version, for its readers,** 2026-12-26 (UTC), by cl-albo1, up to date with `main` at `d2df25e05e229888813ad4b26b084d3416182ef4`, slice-047f landed; its contract passes the contract check there. A subslice of slice-033 (`5ZzLQZGg`), ahead of slice-003a4's design, by devalbo's word.

## Why this slice

devalbo, 2026-12-26: "i've been getting messages that dalbo calls are blocked/locked... i believe there's a lock that can be managed better, because we had a conversation a while ago... is that true". It is. One command at a time has the store, and any other gives up after 10 s. slice-033 made that wait safe, and slice-033a wrote down how long each is. What a command does while it holds it was left: items 220, 281 and 311.

**By `dalbo usage --locks`:** a poll holds it 5.2 s at the median today, 22.2 s the longest, of 142; the median was 2.6 s on 2026-12-24. 12 commands were refused `STORE_LOCKED` today, 39 since 2026-12-22.

**The stress cases didn't find it** (devalbo asked). STRESS-03 is the right case, six authors who send, label and poll at once with nobody refused, on a store with a handful of rows. The shared one has 57,263.

## Interview

- devalbo, 2026-12-26, to the four points below, and to this going ahead of slice-003a4: "yes".
- devalbo, as it was designed: "did any of our stress tests identify this lock/timeout issue?"

## Goal

A command keeps the others waiting only for as long as it writes.

## Done when

The first four are devalbo's, agreed 2026-12-26.

- [ ] **`poll` reads and prints without the lock,** and takes it only to mark messages as seen. With none to mark, or with `--check`, it never takes it.
- [ ] **A message that arrives in between is never marked as seen by mistake.**
- [ ] **Sending and labelling messages hold the lock only while they write.**
- [ ] **Five polls and five writes started together on a busy computer all succeed,** on a store as full as the shared one is.
- [ ] **What the lock was for still holds:** no two messages of one author with a number, no two slices with an id, no label said twice, however two commands meet.
- [ ] **A kind of row a command forgot to name doesn't compile.**
- [ ] `usage --locks`, for `poll`, `sliks tx` and `label`, on a copy of the shared store with a check running: a median hold of 1 s or less, before and after in the record.
- [ ] The docs in the same commits: on `records`, `stores.md` (holding, a read's second look) and the catalog's `poll`; the README.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Why it's held so long.** Every command that writes goes through `commands/signing.ts`, which takes the lock and then runs the whole of the command: it lists what it needs from three stores, decides, prints and writes. Timed on real labels, by `DALBO_TIMINGS=1` with a load of about 90:

   | Label         | Lock held | Writing, of that |
   | ------------- | --------- | ---------------- |
   | `cl-ops1/769` | 10,196 ms | 1,998 ms         |
   | `cl-rp1/660`  | 3,646 ms  | 492 ms           |
   | `cl-ops1/764` | 3,765 ms  | 570 ms           |

2. **Read, then hold.** The kinds a command needs are read with no lock, in parity as now. It works out what it can, and prints. Then it takes the lock, reads what's been added since, decides by both, writes, and lets go. **Rows are only ever added,** so what was read is still there, and what's new is a few rows.
3. **What's new is asked by id:** the rows whose ids aren't among those read. Not by time, since an import brings old ones; nor by SQLite's row number, which a compacting may change. The ids are an index's, and the rows wanted a few.
4. **Two stores are asked, and have to agree.** SQLite by its ids; and the JSON store, whose logs a write reads anyway, once in a hold and not twice. One with a row the other hasn't is `STORE_PARITY`, nothing written. Evolu isn't asked: each write reaches the JSON store before it.
5. **A command names its kinds, and its rows have no others.** `signing.store`, by which a maker lists whatever it likes, becomes `signing.rows`, typed by the kinds named. So a slow read can't come back under the lock unseen.
6. **`poll`** shows what it read, then marks those it showed. One that came in between wasn't shown, so isn't marked, and the next poll has it. One its own agent marked meanwhile, by a second poll, isn't marked twice. `sliks rx` the same.
7. **A command with nothing to write never takes the lock.** `poll --check` does today, and marks nothing. **That's every poll devalbo types, twice over:** the hook runs one with `--check`, and then the clanker runs its own.
8. **A read's second look is of the rows in question alone.** Where the stores differ, today it takes the lock and lists that kind whole again, from all three. A list takes seconds and a write lands every few, so that's an ordinary meeting. Now the store that lacked a row is asked for it by id, with no lock; and only one still missing is asked for under it. Still missing then is a real gap, as now.
9. **What's asked outside the store is asked before the lock:** the boxes' files, which stay listed before the rows (slice-033, Design 8), a file, git. `held` asks nothing but the rows.
10. **A store that has moved on is refused, as now:** its version is looked at again under the lock, and a row read before that's gone says the same, `StoreMovedOn`.
11. **Ten holds one after another have to fit in 10 s.** That's the fourth box, and it's what the median of 1 s is for. The write alone was 0.5 to 2 s. By parts, on the shared store's logs with a load of 110: reading the 156 logs' text 102 ms at the middle and 231 at the worst, comparing it 34, SQLite's new rows under 1. **If the case still has one refused,** it comes back to me, with what the hold was spent on; the next thing to move out is writing the pages, and that changes what a write promises.
12. **Not a longer wait.** It hides the hold, which grows with every message.
13. **A stress case on a full store,** since that's what the cases there couldn't see: STRESS-06, five polls and five writes together, on a made-up store of as many rows as the setting, 60,000 at first. `stress.json` has that number beside `dalbosAtOnce`; **this case runs ten at once, over the six devalbo set,** since the fourth box is theirs and says ten. It's made once, and each try is a copy.

    **`dalbosAtOnce` stays 6 for the rest.** The gate lets a case have no more than there are, so this one has a number of its own, and nothing runs beside it.

14. **The contract:** [shortHolds.contract.ts](shortHolds.contract.ts).

### What it changes, and what that reaches

- **Adds:** `readThenHeld` on `FactStore`, and each store's `AddedSince`; STRESS-06.
- **Reworks:** `signing.ts`; each command that writes, to name its kinds: `poll`, `sliks rx`, `sliks tx`, `label`, `slice add`, `slice set`, `slice start` and its purposes, `cmd`, `init`; parity's second look. Their tests keep what they expect, and take rows in place of a store.
- **Takes out:** `exclusive` from what a command is given. The stores keep it beneath, for `readThenHeld` and the second look.
- **The guide's pages:** `stores.md`, `commands.md`'s `poll`; the words are written with the next version.
- **Reaches:** every command. What each prints, and refuses, doesn't change.
- **Crosses:** none under way in these packages. slice-003a4 writes a run's rows through `signing.ts`, so it's after.
- **Not here:** making the reading itself faster, item 311: a poll takes about as long as it does, and blocks nobody. Before slice-046a's `--watch`.

## Implementation steps

1. The full store made up, and the case on it, run on `main` as it is: it should be refused. How long each hold is, kept as the "before".
2. `AddedSince` in each store, and the two that have to agree.
3. `readThenHeld`; `signing.ts` over it; `poll`, `sliks rx`, `sliks tx` and `label`. The case again: if it's still refused, stop and say (Design 11).
4. The other commands; `exclusive` no longer given to one.
5. The second look.
6. The docs.

## Validation

- **At each place two commands can meet,** by steps and not by chance: a row added between the read and the lock, for a number, an id, a label and a poll's marks; two polls by one agent; an import of old rows; a migration; a gap left by a commit that failed.
- **A second look** that finds the row there, and one that doesn't.
- **STRESS-06,** failing on `main` before the change. **And its fault planted:** the listing put back under the lock.
- `pnpm check`; `pnpm check:all` and `pnpm stress` on its candidate, on a quiet computer, and the case once with a check beside it.

## Timings

`usage --locks` for the three commands, and `poll` from start to end, before and after, on a copy of the shared store: ten runs of each, with a check running and without. A poll mustn't take longer than it does.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** asked for by devalbo; its definition of done agreed; added; drafted by cl-albo1, by reading the code and timing three real labels.
- **Next:** read by cl-vk7, cl-rv1, cl-rp1 and cl-ops1; then brought up to `main`, and to devalbo.
