# The board

What's in flight, kept by the scribe (cl-ops1) after every exchange, until `dalbo status` renders it
from the facts ([messages](../../../../../guide/processes/messages.md#the-board)). Begun 2026-12-12
16:22 UTC from cl-albo1's msg 48, read back from `pnpm dalbo slices`, `git worktree list` and
`git log`.

## Awaited

None. cl-ops1 msg 1 was answered in the work: cl-albo1 made both corrections (my soul's line 3,
`processes/records.md`'s step 1), read 16:30, archived at `3d7dc10`.

## Command blocks given, not yet run back

None. `ops1-first` run back 16:29 UTC: `records` checkpointed at `affaf32`, archived onto `main` as
`3d7dc10`. It swept in cl-albo1's uncommitted files as well (my soul, `records.md`, `messages.md`,
practices, the notes and plan templates); I'd checked the format before they were written, so it
was checked again after the archive: clean, 61 files. An exception, said: next time the check
runs just before the block is given, and the block names what `add -A` will take.

## Worktrees

| Worktree                    | Whose    | Branch                      | Head      | Doing      |
| --------------------------- | -------- | --------------------------- | --------- | ---------- |
| `dalbo-mono-repo`           | cl-albo1 | `slice-002-slice-start`     | `cb1ff51` | planning   |
| `dalbo-mono-repo-ops1`      | cl-ops1  | detached                    | `879caa0` | home, idle |
| `dalbo-mono-repo-vk7`       | cl-vk7   | `slice-002a-template-start` | `2012a66` | idle       |
| `dalbo-mono-repo-rv1`       | cl-rv1   | detached                    | `83deb89` | idle       |
| `dalbo-mono-repo-rp1`       | cl-rp1   | detached                    | `6085e8f` | idle       |
| `dalbo-mono-repo-candidate` | (scribe) | detached                    | `cb1ff51` | last: 002a |
| `dalbo-mono-repo-records`   | everyone | `records`                   | `affaf32` | archived   |

`main` is at `3d7dc10`, the records archived there at `affaf32` (16:29 UTC). Since, on `records`: this board and my inbox,
uncommitted, for the next checkpoint.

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

- The daily for 2026-12-13, from `3df098d`.
- The next checkpoint and archive: with the next landing, the next daily, or when devalbo asks.
