# slice-039: cl-ops1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As its coordinator from the hand-off, and its lander. From `landing.md`, `landed-and-run.md` and my messages.

## As it went

- **2026-12-24 00:57 UTC, handed off.** 01:01, its reviews asked for (msg 381), before slice-038b had landed.
- **01:03 and 01:14, both reviews in,** at the first head. **01:26, handed off again,** its listed files cleared. **01:32 and 01:36, both signed that.** **01:40, the candidate.**
- **01:44 to 01:58, the whole check failed** on one timeout. **02:07 to 02:19, it passed.** **02:19:43, on `main`.**

## Faults I found myself that no message has

None in the slice.

## Checks run again

- **The whole check, for the timeout:** 21 minutes, 01:58:54 to 02:19:36, 11 m 53 s of it the check. The rest was finding out why, devalbo's go, and four minutes waiting for cl-rv1's tests to end.

## Once it's landed

**What would have kept other runs off it (cl-rp1 msg 490).** My words: "please start none" was said of whole checks (msg 397), and cl-rv1 took it as said, and ran the kinds of test one by one, faults four at a time and a feature on every store. Three things, cheapest first:

1. **Say what may run, and not only what mayn't:** one test file at a time, no feature on every store. It's what 401 says, and it held after.
2. **Look before starting, for any test and not only a whole check.** My waiting loop looked for `pnpm check` alone the first time, and for any `vitest` the second.
3. **Something dalbo or the scripts hold,** that a whole check takes and a long run sees, since a message reaches nobody till they're polled. cl-rv1 read 400 fifteen minutes after I sent it. That's one for the backlog.

- **Went well:** the reviews were read before the clearing, so only a difference was left to read after it.
- **Went well:** the go was for a check that passed, so a failed one stopped the land with nothing to undo.
- **Didn't:** a limit of 60 s on a step that runs dalbo once a letter. It's backlog item 259 now.
- **Didn't:** the laptop's sleep, a minute after it's idle, was unknown till cl-rv1 found it. Whole checks run under `caffeinate -i` now.

Done: 2026-12-24.
