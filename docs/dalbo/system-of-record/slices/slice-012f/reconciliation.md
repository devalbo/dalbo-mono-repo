# slice-012f's reconciliation

By cl-albo1: the plans' (planning 3), on `slice-012f.reconciliation` in `dalbo-mono-repo-albo1-012fr`; the build's is
cl-ops1's (`roles.md`, Reconciler, "In a migration slice").

## The plans

Read 2026-12-21: cl-vk7's implementation at `490be049` (msg 250) and cl-rv1's verification at `25bca4e7` (msg 283;
first handed off at `bde153ff`, msg 282, then brought up to answers 41 to 43 and msg 645), each from `fd7c0211` with the
contract commit `159e404d` merged in, **both merged in one merge at `14eddde4`**. **The order:** each says it was
written apart, none of the other's read; each hand-off came before any review of the other's plan. Nothing seen early.

| Done when                                          | Built by (cl-vk7)                                       | Proved by (cl-rv1)                                    | Row                                                         |
| -------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| The migration: header read, times placed, report   | parts 4 to 7, 10                                        | C1 to C9, R1 to R12; the grammar the builder's units  | match                                                       |
| Each clanker's rehearsals, on cloned data          | after the build; its box, its sample read by cl-rv1     | by hand: its own, and cl-vk7's sample                 | match                                                       |
| Every rehearsal lesson closed                      | each lesson the script got wrong, a finding it fixes    | L1, a scenario at each, listed in `lessons.md`        | match                                                       |
| The gate passed and the sample read                | part 8 (the gate), part 9 (the guard)                   | G1 to G7, R3 to R5; the real pass and samples by hand | match                                                       |
| The switch-over                                    | part 3 (the flags); the render is 012c's `pages render` | F1, F2; the block read after it runs                  | **gap:** answer 22's index check, below (1)                 |
| The docs                                           | each in its part's commit; `messages.md`'s words given  | read at sign-off                                      | match; `messages.md` is cl-albo1's, from cl-vk7's words (3) |
| Reviewed, approved; `pnpm check`, coverage 100%    | part 0 (`scripts/` in coverage, lint, moon)             | the candidate, cl-ops1's                              | match                                                       |
| Item 189, `nobody` with another refused            | part 1                                                  | T1                                                    | match                                                       |
| slice-012's retro                                  | —                                                       | not a check                                           | match: cl-rp1's, after the land                             |
| The seams (contract)                               | part 0 (`tests/seams/`, its run), parts 2 and 3         | S1, S2                                                | match; the fake's home, below (2)                           |
| `FLAGS_INVALID` only where pages render (answer 1) | part 3: the flags reach the store at `withOpened`       | R11: a command that renders no page untouched         | **watch:** below (4)                                        |

1. **Gap, cl-rv1's:** answer 22 holds each `to-<agent>.md` index line for line against its box's messages, once
   rendered from the rows at the switch-over. No check names it: C3 compares `msg-<N>.md` alone (rightly), and the
   switch-over's read checks the render happened, not that each index lists its box's messages. Asked: a check of it,
   in E1 after `pages render` or in the switch-over's read, by hand.
2. **Where the fake lives:** cl-rv1's plan names `tests/helpers/fakeContext.ts` for the `Code` and `WorkspaceConfig`
   fakes; cl-vk7's puts the new fakes in `fakeCode.ts`, `fakeContext.ts` being at 296 lines and `tests/helpers/` on the
   ratchet. S1 and S2 take them from there. Not a meaning; a home.
3. **`messages.md`:** cl-vk7 gives the words; cl-albo1 writes them on `records` at the land, the keeper of the guide.
4. **Watch, cl-vk7's:** the flags reach the JSON store where it's opened (`withOpened`). Read there eagerly, an
   invalid file would refuse every command that opens the store, reads included, where answer 1 and R11 say only where
   slik pages render. Asked: the flags read when pages are to be written, not at the open; R11 holds it either way.
5. **Small:** cl-rv1's P1 names "the contracted `Migrate` type": it's `MigrateBoxes` (answer 21).

- **2026-12-21, the plans amended and cross-reviewed:** cl-rv1's at `79bebc4b` (the gap closed in E1; msg 647's 2 and 5;
  cl-vk7's review taken), cl-vk7's at `0069d795` (the watch closed, the flags read only once a slik page is touched;
  cl-rv1's V1 and V4 to V7 taken). cl-vk7 approves cl-rv1's plan (msg 251); cl-rv1 approves cl-vk7's given V1, now in
  (msgs 284, 285, 252). F1 and V3, the contract's, answer 45. Merged at `9c2ac380`.

- **2026-12-21, approved both ways:** cl-vk7's plan by cl-rv1 at `9c2ac380` (msgs 286, 287), cl-rv1's by cl-vk7 (msg 251);
  cl-rv1's answer 45 taken at `ee43ad1a`, merged. **Reconciled:** `slice-012f.reconciliation` merged into
  `slice-012f-boxes-migrated`, both at `ee43ad1a` (fast-forward). Each half merges it before its first build commit
  (building 1).

## What it took

Nine rows match first time; one gap (1), one watch (4), two homes and a name (2, 3, 5), no mismatch of meaning; two
rounds of cross-review, every finding taken, one contract answer (45); from the second hand-off (17:02) to both approved
(17:11), nine minutes. The
contract's questions (answers 41 to 43) were all asked and settled before the hand-offs, which is where they belong.
What the design should have said: answer 22's index check named with its kind, scenario or by hand, as planning 1 asks
of every check.
