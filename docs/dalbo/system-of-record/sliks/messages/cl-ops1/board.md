# The board

What's in flight, kept by the scribe (cl-ops1) after every exchange, until `dalbo status` renders it
from the facts ([messages](../../../../../guide/processes/messages.md#the-board)). Begun 2026-12-12
16:22 UTC from cl-albo1's msg 48, read back from `pnpm dalbo slices`, `git worktree list` and
`git log`.

## Awaited

| Message       | To       | Sent         | Waits for                                                              |
| ------------- | -------- | ------------ | ---------------------------------------------------------------------- |
| cl-ops1 msg 5 | cl-albo1 | Dec 12 16:49 | the dailies' parts 1 and 6 name what's only on slice-002's branch      |
| cl-ops1 msg 6 | cl-albo1 | Dec 12 16:51 | bfg's answer: part 1's skip, part 8 smells, a since, load with timings |

Answered: msg 3 by clanker-1 msg 5 (16:48:18, read 16:51), msg 7 by its resend (read 16:56); msg 8 to
cl-albo1, for the record, its three more. msg 2 and msg 4 by cl-albo1 msg 52 (16:41): the checkpoint step in `records.md`, the
dailies' parts in `dailies.md`, item 45 widened on `slice-002-slice-start` at `59120c0`; all in
cl-albo1's checkpoint-18, with devalbo.

## Command blocks given, not yet run back

| Id  | Given | What |
| --- | ----- | ---- |

devalbo OK'd `pnpm outdated -r`, run 16:48. Asked: the network for Node's latest and release notes
(part 4's ⚑).

Run back: `ops1-dailies-wt` (filed 17:01), my home detached at `592edfd`. `ops1-settle` (filed 16:47), my box at `63660e3`, archived onto `main` as `592edfd`, the main
checkout back on `slice-002-slice-start`. `ops1-first` 16:29 UTC: `records` checkpointed at `affaf32`, archived onto `main` as
`3d7dc10`. It swept in cl-albo1's uncommitted files as well (my soul, `records.md`, `messages.md`,
practices, the notes and plan templates); I'd checked the format before they were written, so it
was checked again after the archive: clean, 61 files. An exception, said: next time the check
runs just before the block is given, and the block names what `add -A` will take.

## Worktrees

| Worktree                    | Whose    | Branch                      | Head      | Doing       |
| --------------------------- | -------- | --------------------------- | --------- | ----------- |
| `dalbo-mono-repo`           | cl-albo1 | `slice-002-slice-start`     | `59120c0` | planning    |
| `dalbo-mono-repo-ops1`      | cl-ops1  | detached                    | `592edfd` | the dailies |
| `dalbo-mono-repo-vk7`       | cl-vk7   | `slice-002a-template-start` | `2012a66` | idle        |
| `dalbo-mono-repo-rv1`       | cl-rv1   | detached                    | `83deb89` | idle        |
| `dalbo-mono-repo-rp1`       | cl-rp1   | detached                    | `6085e8f` | idle        |
| `dalbo-mono-repo-candidate` | (scribe) | detached                    | `cb1ff51` | last: 002a  |
| `dalbo-mono-repo-records`   | everyone | `records`                   | `63660e3` | archived    |

`main` is at `592edfd`, the records archived there at `63660e3`. Since, uncommitted: this board.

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

- The dailies' first run: every part filed in the 2026-12-12 daily; to checkpoint and archive.
- The daily for 2026-12-13, from `3df098d`.
- The next checkpoint and archive: with the next landing, the next daily, or when devalbo asks.
