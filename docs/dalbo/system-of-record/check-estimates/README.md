# Check estimates: how long we said, how long it took

Before a clanker starts one of the named check runs below, it says how long it'll take, and why; after, it writes what it took, and why it missed. devalbo, 2026-12-22: "in bfg monorepo, clankers were told/assigned via souls, i believe, to give estimates about how long a check would take and record how long they took... i'd love to copy that pattern here".

**Copied from bfg-mono-repo's** `docs/history/candidate-estimates.md` (at `7ce6e0de0`), where clanker-scribe does it for each candidate: "include reasoning in time estimates as well", then "record these estimates for later comparison and tuning" (its user, 2026-12-09). **Here it's every clanker's,** not the candidate builder's alone. By hand until dalbo keeps it (backlog item 118).

## The rule

1. **Which checks: the named ones, and no others** (devalbo, 2026-12-22: "only do this for named types of check runs, btw, not quick or ad hoc"):

   | Name         | What it is                                                                                        |
   | ------------ | ------------------------------------------------------------------------------------------------- |
   | `candidate`  | a candidate's check, before it lands: from the cache where the full check passed at the same code |
   | `full-check` | `pnpm check:all` at a head that's relied on: a hand-off, a reconciliation, a sign-off             |
   | `daily`      | the dailies' run of the checks, `pnpm daily`; the first took 24 m 33 s, 13 m 3 s of it stress     |
   | `stress`     | `pnpm stress`                                                                                     |

   **Not** one test file, one kind of test, a run while building, a planted fault or a trial, however long it takes. A new name is added here first.

2. **Before it starts,** add a row to your own file here, `by-<you>.md`: the range, the likeliest, and why. Tell devalbo the likeliest when you start it, or in the block you give.
3. **After, the same row:** what it took, and what you missed by and why. A failed run says how far it got; one not timed says so.
4. **The estimate isn't changed once the check has started.** A wrong one, explained, is what teaches the next.
5. **How you work it out is yours** (devalbo, 2026-12-13: "no requirement on how you come up with it, only that you give one and know that it'll be evaluated/reviewed"). Never hold up a check to make a better guess.

[`timings.md`](../timings.md) still has each candidate's times by kind of test; this has the guess beside the whole.

## The file

Newest last, one writer a file.

```markdown
# Check estimates, by <agent>

| Name | At which head | Started (UTC) | Range | Likely | Why | Load at the start | Took | Missed by, and why |
| ---- | ------------- | ------------- | ----- | ------ | --- | ----------------- | ---- | ------------------ |
```

## What to weigh

- **What moon has in its cache:** the biggest cause of a miss so far, here and in bfg. A docs-only change replays nearly everything; `--force` replays nothing.
- **The load, and what else is running:** slice-012f's scenarios took 20 m 57 s where the whole of slice-012e's candidate took 8 m 41 s, the load 19.9 at the start.
- **The worker pool, once slice-031h is on `main`:** checks at once share 13 test workers, so one beside others waits in line and takes longer, and says so each minute. In a new worktree short suites wait too, till each has passed once there. Three checks at once with nothing cached took 15 m 34 s, 20 m 40 s and 22 m 38 s.
- **The last like run,** in your file, another's, or `timings.md`.
- **What the change adds:** scenarios and integration tests take the longest.

## The estimates we'd made already

Copied from each slice's `landing.md` on 2026-12-22, cl-ops1's all; the reasons are shortened.

| Slice's candidate | Day        | Estimated | Took     | What the note says                                         |
| ----------------- | ---------- | --------- | -------- | ---------------------------------------------------------- |
| slice-014         | 2026-12-13 | 90 s      | 2 m 24 s | the kinds of test, now run side by side, slowed each other |
| slice-003a2d      | 2026-12-14 | 2 m 30 s  | 1 m 28 s | the cache, and fewer runs side by side                     |
| slice-003         | 2026-12-14 | 15 s      | 0.1 s    | 15 of 16 tasks from the cache                              |
| slice-003a2a      | 2026-12-14 | 3 m       | 2 m 35 s | 7 of 16 from the cache                                     |
| slice-003a2       | 2026-12-14 | 20 s      | 1 m 9 s  | integration ran again, where the cache was counted on      |
| slice-013a        | 2026-12-14 | 2 to 3 m  | 2 m 59 s | 9 of 16 from the cache                                     |
| slice-017         | 2026-12-15 | 5 m       | 19.0 s   | three tasks from the cache                                 |
| slice-024         | 2026-12-20 | 4 m       | 2 m 31 s | more from the cache than expected                          |

**Of the eight, five were too long, two too short, and one in its range.** Too few to say more.
