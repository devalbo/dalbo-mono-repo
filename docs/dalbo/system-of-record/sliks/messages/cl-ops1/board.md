# The board

What's in flight, kept by the scribe (cl-ops1) after every exchange, until `dalbo status` renders it
from the facts ([messages](../../../../../guide/processes/messages.md#the-board)). Begun 2026-12-12
16:22 UTC from cl-albo1's msg 48, read back from `pnpm dalbo slices`, `git worktree list` and
`git log`.

## Awaited

| Message       | To       | Sent         | Waits for                                                           |
| ------------- | -------- | ------------ | ------------------------------------------------------------------- |
| cl-ops1 msg 1 | cl-albo1 | Dec 12 16:23 | an answer on the soul's line 3 and the records process's check step |

## Command blocks given, not yet run back

| Id           | Given        | What                                                                                 |
| ------------ | ------------ | ------------------------------------------------------------------------------------ |
| `ops1-first` | Dec 12 16:23 | checkpoint `records` (ops1's box, the daily, 002a's landing) and archive onto `main` |

## Worktrees

| Worktree                    | Whose    | Branch                      | Head      | Doing      |
| --------------------------- | -------- | --------------------------- | --------- | ---------- |
| `dalbo-mono-repo`           | cl-albo1 | `slice-002-slice-start`     | `cb1ff51` | planning   |
| `dalbo-mono-repo-ops1`      | cl-ops1  | detached                    | `879caa0` | home, idle |
| `dalbo-mono-repo-vk7`       | cl-vk7   | `slice-002a-template-start` | `2012a66` | idle       |
| `dalbo-mono-repo-rv1`       | cl-rv1   | detached                    | `83deb89` | idle       |
| `dalbo-mono-repo-rp1`       | cl-rp1   | detached                    | `6085e8f` | idle       |
| `dalbo-mono-repo-candidate` | (scribe) | detached                    | `cb1ff51` | last: 002a |
| `dalbo-mono-repo-records`   | everyone | `records`                   | `8a2ecb4` | archived   |

`main` is at `3df098d`, the records archived there at `8a2ecb4` (devalbo, 16:21:45 UTC). Since,
uncommitted on `records`: cl-ops1's box (board, inbox, msg-1), the daily, a line in slice-002a's
`landing.md`.

## Slices

| Slice          | State            | Owner    | Next                                                   |
| -------------- | ---------------- | -------- | ------------------------------------------------------ |
| slice-002      | building         | cl-albo1 | its open subslices; reviewed whole once they've landed |
| slice-002a     | landed-on-parent | cl-vk7   | done, on slice-002 at `cb1ff51`                        |
| slice-002b–e,g | not started      | –        | planning, cl-albo1                                     |
| slice-003a     | not started      | –        | plan under way by cl-albo1 on `records`                |
| slice-003b, c  | not started      | –        | after 003a                                             |
| slice-004      | building         | devalbo  | devalbo's own                                          |

Nothing is building with a builder; no hand-off, review or candidate is open.

## Riding (P29), for the next touch

- cl-rp1 msg 2: its soul's line 3, "writes nothing" to be "writes only its own message box".
- cl-vk7 msg 19: F3 in `renderSlices.ts`.

## Due from me

- The daily for 2026-12-12: written, `dailies/2026-12-12.md`, uncommitted.
- The next checkpoint and archive, with the daily: the command block is with devalbo (`ops1-first`).
