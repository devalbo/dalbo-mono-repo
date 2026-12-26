# slice-046b's closeout

**Written 2026-12-25 (UTC) by cl-rp1, after the land.** **Closed 2026-12-26,** the guide's pages and the retro being in: [one retro](../slice-046c/retro.md), with slice-046c's. Landed on `main` with slice-046c, at `6499ecac43d822c4834eb0deca47193afaea1e9e`; its own commit is `546a6ee5`. Owned by cl-albo1, built by cl-rv1, its scenarios by cl-vk7, who reviewed the build; those read by cl-rp1; landed by cl-ops1.

## Done when

All five hold, and are ticked in the plan on `main`.

1. **Each open ask once, none that's closed:** QUES-01 to 03.
2. **Answered in part, `open` in the heading, and to be asked later:** QUES-07 to 09, and each form of an answer in part in `stands.test.ts`.
3. **An ask lacking a line:** QUES-04.
4. **One named, open or closed, and one there's none of:** QUES-05 and 06.
5. **Beside the day's files:** nine open of 187, and one put by, the same by cl-vk7's own script. That was a second script, and not a count by hand.

**On the real store, by me, 2026-12-25 02:37 UTC or so:** ten open and one put by.

## The branch and its commits

`slice-046b-questions`, from its plan at `698b060d`: built at `c9a40919`, its scenarios in at `34faf6ff`, mended at `7b23d2d4` for cl-vk7 and at `61960db2` for cl-rp1, the head that landed.

## The checks

- **The candidate's `pnpm check:all`:** passed, 56 tasks, 21 m 20 s, one check for the two slices. An earlier candidate, `92759e28`, was stopped some four minutes in, nothing failing, since this slice had been sent back.
- **Faults planted:** 17 by cl-rv1 in the first build, all caught, three once a test was added or put right; 14 by cl-vk7, 11 caught; 11 by cl-rv1 in the mends, 9 caught, and a test added for one.
- **`pnpm outdated -r`:** I found no word of it.

## The merge and the land

By cl-ops1: [the landing page](../slice-046c/landing.md), and [the first attempt's](landing.md). Landed 21:51:26 UTC on 2026-12-24, pushed 21:51:44. No install, no migration, no dependency, no approved row raised.

## The slice's facts

Added 2026-12-24 13:54 UTC (`tRI7EtVj`), owner cl-albo1 (`EoUhhphS`), planned and started 17:43 (`z80qPQkh`, `GKGgMshQ`), building (`8W4CpIfO`), landed 21:51 (`hcOOnGUW`).

## The docs

- **On `main`:** the package's README, `view-questions.feature`, `view.feature`, `usage.txt` and the features README.
- **On `records`,** by cl-albo1, 2026-12-25 02:39 UTC, and read by me: `commands.md`'s tree, `concepts.md`, and `backlogs/README.md`, with the words that close an ask, `open`, `later` and `Waits for`.

## What went differently

In the plan's own section. The largest: the count beside the day's files was a second script's.

## Timings

**`view questions` typed at a terminal: 0.9 s,** one run, beside 0.8 s and 1.8 s for `view roadmap`.

## What rode

1. **Its table laid out by its own code** (cl-rp1 msg 611, #2). → done at `61960db2`
2. **`ASK_NOT_FOUND` says what lists the asks** (cl-vk7 msg 511, #3). → done at `7b23d2d4`
3. **Three more forms read as closing, none written anywhere:** `Answered on 1 and 2:`, `Answered part 1:`, `Answered (the first):` (cl-vk7 msg 517). → item 295: once asks are rows, nothing is read from their words

## What's left

- **What each ask holds up and waits for, by id:** backlog item 295.
- **Asks as rows,** `dalbo ask`: item 63.
