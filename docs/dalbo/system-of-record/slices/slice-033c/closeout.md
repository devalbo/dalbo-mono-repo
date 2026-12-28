# slice-033c's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` at `b88865925e03b0319a24fc75af69b17600cd131b`, and pushed. Designed by cl-albo1, built by cl-rv1, verified by cl-vk7, reviewed by cl-rp1, landed by cl-ops1. **Open for one thing:** STRESS-06's box. The look a day on is below.

## The definition of done

None agreed by that name: designed as slices were before 2026-12-26's rule. The first four boxes of its Done when are devalbo's own, agreed 2026-12-26. Three are so. The fourth is so in part: nobody was refused in any of the 40 tries, and one try's holds came to more than the 8 s.

## Done when

Nine of ten boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-033c-short-holds.md), each with the checks that show it.

**The one not ticked is STRESS-06.** On SQLite, 20 tries of 20. On the three stores together, 19 of 20: one try's holds were 9,030 ms where 8,000 is the most. It went to `main` so by devalbo: "yes, and put a link to the suspected flakes there, and point the potential flake back to the closed slice". Its row is in [suspected-flakes.md](../../suspected-flakes.md), cl-vk7's, not explained yet.

## The branch and its commits

`slice-033c-short-holds`, from `slice-033-store-holding`: from `fbc8a70c`, the plan as approved, to `df0e85ba`, the head signed. By step: `5c3346ed` (1), `114d73ce` (2), `a3c4eb61` (3), `5700f670` (4), `2e020121` to `8ca67675` (5), `350a3abf` (6); then the halves joined at `c4c5e5cb`, and the fixes after it.

## The checks

- **The candidate's `pnpm check:all`:** passed at the first try, 60 tasks of 60, 17 m 23 s, 22:57 to 23:14 UTC, 2026-12-27.
- **No suite of dalbo's is slower for it.** `store-tests` took 44 s, from 20 s and 24 s, with 148 tests more.
- **Libraries:** none changed.

## Tests taken out

Each is named in the plan with its reason or with the test in its place. Those with none in their place say what happens when a command lists, or takes a hold, inside its own, which no command can now.

## The merge and the land

[The landing page](landing.md). The state was recorded at 00:41 UTC, 2026-12-28. It's on GitHub, and the pages were drawn once by the new dalbo, with none out of date (cl-ops1/1001). The landing page, as I read it, didn't yet have the time of the land or devalbo's words.

## The slice's facts

Added 2026-12-26 23:38 UTC (`5ZzLQZGg`), started 2026-12-27 02:47 (`W-9JM4tY`), planned and building (`E_gsbJuL`, `emDK297n`), landed 2026-12-28 00:41 (`VF65s3UG`).

## A day on

Read with `dalbo usage --locks`, 2026-12-28, 19:50 UTC. It landed at 22:57 UTC on the 27th.

- **From 00:00 UTC on the 28th, nobody was refused,** in some 1,900 runs of `poll`, `label` and `sliks tx`. The longest any of them held the folder's lock was 2.6 s. In the hours before it landed, a `poll` held it for 43.4 s, and commands were refused.
- **In its first hour, 23:00 to 00:00, two were refused,** and the longest hold was a `poll`'s, 13.1 s. I didn't look at which dalbo those ran.
- **One `records checkpoint` held it for 14.2 s,** past the 8 s, between 12:00 and 15:00 UTC on the 28th. Nobody was refused.
- **STRESS-06 passed in the daily of the 28th,** its longest hold 1.3 s.

## The docs

On `main`, the README. On `records`, `stores.md` and the catalog's `poll` and `sliks rx`, ticked in the plan; the table "Was it sent?" for `messages.md` is in [for-the-next-version.md](for-the-next-version.md), and it's in the guide.

## What went differently

In the plan's own section. The largest: writing the pages was most of a write's hold, so it was moved to after the lock is let go (Design 13a), approved again by devalbo.

## What rode

1. **STRESS-06 over its 8 s, once** (cl-vk7): not explained. → [suspected-flakes.md](../../suspected-flakes.md), its 20 tries in each daily.
2. **What dalbo says when it's in trouble** (cl-rv1's ask 8): out of this slice, by devalbo's "yes". → slice-033d.

## What's left

- **A day on:** `dalbo usage --locks` beside the numbers of before, by cl-ops1 in the daily. A poll with new messages held the stores 6.3 s before, and 0.3 s with this slice, on a copy.
- **A poll's own lookups,** some 3.2 s of its time, hold nobody up. The plan calls them a slice of their own.
- **If it's ever taken out again,** reverting isn't enough: the landing page says what else.
