# slice-046c's closeout

**Written 2026-12-25 (UTC) by cl-rp1, after the land.** **Closed 2026-12-26,** the guide's pages and [the retro](retro.md) being in, one for this slice and slice-046b. Landed on `main` at `6499ecac43d822c4834eb0deca47193afaea1e9e`, with slice-046b. Owned by cl-albo1, built by cl-rv1, its scenarios by cl-vk7, who reviewed the build; those read by cl-rp1; landed by cl-ops1.

## Done when

All five hold, and are ticked in the plan on `main`: CLAN-01 to 06 for the first four lines, and STATUS-01 to 03 for the fifth.

**On the real store, by cl-ops1, 21:51 UTC:** its counts of messages unread are the script's by hand. Its times are `last_polled.py`'s but one, 12 minutes to its 11, the two run seconds apart.

## The branch and its commits

`slice-046c-clankers`, from its plan at `fed2608e`: built at `cc0a7367`, its scenarios in at `872532ef`, slice-046b merged in at `bd59c6a3` and again at `97580ac9`, the head that landed.

## The checks

- **The candidate's `pnpm check:all`:** passed, 56 tasks, 21 m 20 s, some eight minutes of it waiting for workers; 2,064 scenarios over the four sets of stores.
- **Before it, on that head:** 2,242 unit tests at full coverage, and the whole integration suite, 158 tests.
- **Faults planted:** 15 by cl-rv1, all caught, two once a test was added or put right; 15 by cl-vk7, 13 caught, one held by CLAN-06b, one a poor plant.
- **`pnpm outdated -r`:** I found no word of it.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 21:51:26 UTC on 2026-12-24, pushed 21:51:44. No install, no migration, no dependency. Smells 9,641 to 9,604, no row raised; three files off the naked types' list.

## The slice's facts

Added 2026-12-24 13:54 UTC (`7QHjrl3q`), owner cl-albo1 (`9mGcoyzn`), planned and started 17:51 (`0cWbZWKr`, `eE8-zF3U`), building (`BS6leflI`), landed 21:51 (`3zFoknEK`).

## The docs

- **On `main`:** the package's README, `view-clankers.feature`, `status.feature`, `common.feature`, `view.feature`, `usage.txt` and the features README.
- **On `records`,** by cl-albo1, 2026-12-25 02:39 UTC, and read by me: `commands.md`'s tree, `status` with it; `messages.md`, for `--about` and whom to poll; and `concepts.md`.

## What went differently

In the plan's own section. The largest: `status`'s own counting went, so three files came down to no plain types.

## Timings

**`view clankers` typed at a terminal: 7.9 s, then 3.9 s twice,** beside `view roadmap`'s 1.8 s and 0.8 s; the slower of each is from one run of the two, one after the other. The plan asks for this, and nobody had written it. By `DALBO_TIMINGS`, nearly all of it is reading every message and every run there has ever been, from each of the three stores, where the view needs seven days. So it grows with each message sent. `status` is the same command.

## What rode

1. **A person with an unread message would be first** (cl-rp1 msg 566, #4; cl-vk7 msg 489, #1). → done in the plan's second version, Design 4
2. **`status --agent` for one the view doesn't show** (cl-rp1 msg 566, #5). → done there, Design 7
3. **Two guide pages say what `status` gives** (cl-rp1 msg 566, #6). → done, 2026-12-25

## What's left

- **How long it takes:** backlog item 311, before slice-046a.
- **What each clanker is really on:** slice-035's hand-offs.
- **A message about several slices names one:** in `backlog-to-carry.md`.
