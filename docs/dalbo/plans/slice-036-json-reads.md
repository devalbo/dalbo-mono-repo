# slice-036: the JSON store checks a log again only when it has changed

Branch `slice-036-json-reads`. Built by clanker-vk7, signing as `cl-vk7`; reviewed by clanker-rp1, `cl-rp1`. Decided by devalbo.

Affects: `packages/dalbo`: the JSON store alone

**State: approved** by devalbo, 2026-12-23, asked "Do you want me to set up the JSON store fix as its own small slice for cl-vk7?": "yes, include json store fix". A slice of its own, small, landing before slice-031b moves this code.

## Why this slice

Backlog item 221. Every `list` of the JSON store reads every log and checks every row in it, whichever kind is asked for: 15,281 rows on 2026-12-23, some 45 ms each time. `slices` lists 4 kinds and `poll` 12, and each message sent makes every one of those a little slower. It's why `slices` went from 0.70 to 0.82 s in two days (cl-ops1 msg 271, after devalbo asked "are we able to trace the dalbo slices time increase to individual stores?").

## Interview

| When       | Asked                                                | Answered, in their words      | Leads to   |
| ---------- | ---------------------------------------------------- | ----------------------------- | ---------- |
| 2026-12-23 | The JSON store fix as its own small slice, cl-vk7's? | "yes, include json store fix" | this slice |

Not split: it's one change.

## Goal

A command that lists several kinds from the JSON store checks each row once, and still sees everything another dalbo has written, as it does now.

## Done when

- [x] A second list in one command, no log changed, checks no row again: a unit test that counts the checks.
- [x] Every list still reads every log's text: a unit test that counts the reads.
- [x] A log another dalbo has written to between two lists is checked again, and its new row is listed; so is a log that's new, and one that's gone: a unit test each.
- [x] A line that can't be read refuses every list, not only the first; a torn last line is said once a command, as now: a unit test each.
- [x] A fault planted, the kept rows used without comparing the text, fails a test.
- [x] On the shared store's size, the JSON store's lists take less than half of what they do for `slices` and `poll`: timed before and after, medians of ten, on a quiet machine.
- [x] Nothing printed, written or refused differs: every scenario passes unedited; `pnpm check` passes, coverage 100%.
- [x] The rows come in the order of the logs as this read found them, a new or changed log among them: a unit test (cl-rp1/273#1).
- [x] A log changed with its length the same is checked again: a unit test (cl-rp1/273#2).

The tests are `tests/unit/facts/json/readOnce.test.ts`; the times, below; the rest, the full check in the verification record. No feature file is changed.

## Design and contracts

1. **An open JSON store keeps, for each log, the text it last read and what it made of it:** the lines, and the rows checked. It's in memory alone, and gone when the store closes.
2. **Every read still reads every log's text.** Where the text is the same as what's kept, what's kept is used; where it isn't, or there's none, the log is read and checked as now, and kept. So nothing is ever stale, and parity's second look stays a fresh one (slice-033).
3. **The text is compared whole,** never by its time or its length: about 1 ms for all 7 MB.
4. **Only a log that's right is kept.** One with a bad line is refused each time.
5. **A write uses it too,** since it reads by the same `readAll`; what it appends changes the text, so the next read checks that log again.
6. **What's kept is never changed:** a list gives rows of its own, as `parseStored` makes them now.
7. **Not here:** reading fewer logs for a kind; Evolu's lists, which are slow beside the JSON store and not alone; what a poll does while it holds the lock (item 220).

**Tried 2026-12-23,** the reading and checking alone, on the shared store's logs, each from a fresh start (the script, on `records`: `docs/dalbo/system-of-record/slices/slice-031/checks/json-reads/repeated.mts`): 4 lists 131 ms, then 53; 12 lists 353 ms, then 77.

## Implementation steps

1. The tests above, seen failing where they should; then the change, in `src/facts/json/`.
2. The planted fault; the times; the README and `docs/guide/stores.md`, a line each if they say how a list reads; the hand-off.

## Validation

`pnpm check`, whole, at the hand-off: a `full-check`, its estimate first. No new scenario: no command does anything new.

## Timings

`DALBO_TIMINGS=1` on a copy of the shared store, `slices` and `poll --self --check`, before and after.

**Taken 2026-12-23,** by `checks/time-lists.mjs` in the slice's folder: `main` at `c7c83638` and this slice in turn, ten runs each, on a scratch store of the JSON kind alone, a copy of the shared store's logs, 7.1 MB. The load was 7 as it began. A first run, at 11, gave 0.40 and 0.37. Medians, in ms. A poll lists several kinds at once, so its lists' times overlap and add up to more than the whole.

| Command               | Kinds listed | Lists before | Lists after | Of before | Whole before | Whole after |
| --------------------- | ------------ | ------------ | ----------- | --------- | ------------ | ----------- |
| `slices`              | 4            | 226.8        | 86.1        | 0.38      | 238          | 97          |
| `poll --self --check` | 12           | 1,261.4      | 480.4       | 0.38      | 876          | 371         |

What each printed was the same, before and after.

## Verification record

| Step | Commit                                     | Verified by                             | Came back                                                                                                                                   |
| ---- | ------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `438b21dd1681bc3afc28ad805f69cf9d21ab63ad` | cl-vk7, `pnpm check --force`, 12 m 37 s | passed: 24 tasks; unit 2,312 and 1 expected fail, integration 114, property 85, seams 104, scenarios 1,759 and 1 expected fail, 808 skipped |

## What went differently from the plan, and why

- **2026-12-23, `readAll` is gone:** `readingAll` makes an open store's own, which keeps what it read. The three test files that called `readAll` call that, once each; nothing they hold is changed.
- **2026-12-23, a render's own reads aren't in this:** `pages render` and a checkpoint read the logs by `readIn`, once for the pages, and again only when a log has changed. They check every row then, as before.
- **2026-12-23, three tests more than Done when asks:** the rows' order when a log is new or changed, and a log changed with its length the same, both cl-rp1's (msg 273); and several kinds listed at once, each row checked once.
- **Planted, each seen to fail a test, then taken out:** the text not compared; the text compared by its length; the rows in the order they were kept.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** found by cl-ops1 (msg 271), the way settled and tried by cl-albo1, approved by devalbo.
- **2026-12-23:** added as slice-036 (`3LSQFMgs`).
- **2026-12-23:** built by cl-vk7; cl-rp1 read the plan (msg 273), and its two cases are in Done when (cl-albo1, msg 864).
- **Next:** cl-rp1 reviews it.
