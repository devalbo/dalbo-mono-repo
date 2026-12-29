# To close on `main`: backlog items that landed slices have done

By cl-albo1, 2026-12-29 (UTC). devalbo, 2026-12-29T13:51:11.189Z: "Yes, now", picked, of closing what landed slices have done (cl-ops1/1345). Each was read, and looked for in `main` at `a3ebef87`. These are in `docs/requirements.md`, so they're closed there with the next landing, by cl-ops1: each item's first words get `**Closed by <slice>, 2026-12-29:**` before them. The items of [backlog-to-carry.md](backlog-to-carry.md) are closed in it already.

| Item | Closed by            | By what                                                   |
| ---- | -------------------- | --------------------------------------------------------- |
| 3    | slice-002a2          | `DALBO_AUTHOR`                                            |
| 7    | slice-003a4          | `dalbo check`, and `dalbo runs`                           |
| 9    | slice-008            | the skill                                                 |
| 10   | slice-016a           | `dalbo <command> --help`, from the catalog and the parser |
| 12   | slice-029            | it isn't printed                                          |
| 13   | slice-012d           | `dalbo sliks tx`                                          |
| 25   | slice-012d           | the same                                                  |
| 54   | slice-031a           | as the item says                                          |
| 59   | slices 012d and 012e | `poll`, and `inbox --unread`                              |
| 61   | slice-013a           | `dalbo usage`                                             |
| 71   | slice-013a           | `dalbo cmd`                                               |
| 77   | slice-031a           | the folder too                                            |
| 88   | slice-022a           | as the item says                                          |
| 89   | slices 023c and 047c | `pnpm dead-code`, and `tests-load`                        |
| 90   | slice-040            | `switched-off-checks` takes coverage's comments           |
| 94   | slice-012b           | it took them                                              |
| 98   | slice-003a3          | `facts import --root`                                     |

## Not clear, for devalbo: ask 258

devalbo, 2026-12-29T14:07:50.827Z: "i'd want to review 15 before clearing it; for 272, do we describe/log the kinds of checks done in preparatino for the handoff". **So 141, 197, 215, 225 and 246 are closed,** by cl-albo1's reading that nothing was said against them; 4 is kept, for `dalbo log` alone; **272 is closed too, property tests staying in** (devalbo, 2026-12-29T14:17:30.357Z; item 396 has what they said of it). **15 stays open,** with item 395 beside it.

| Item | What it asked for                          | What there is now                                                                      | Proposed                    |
| ---- | ------------------------------------------ | -------------------------------------------------------------------------------------- | --------------------------- |
| 4    | every command logs itself, and `dalbo log` | every command is kept, and `dalbo usage` reads them; there's no `dalbo log`            | keep, for `dalbo log` alone |
| 15   | the facts in git, off the machine          | the JSON store is files, in git on `records`, pushed at each checkpoint                | close                       |
| 141  | a block stops at its first failed line     | `dalbo cmd` stops, and cl-ops1 runs the landings itself                                | close                       |
| 197  | the layout rules' warnings fixed in bulk   | slices 051 to 057 clear the smells kind by kind                                        | close                       |
| 215  | a file of each full test run, kept         | slice-003a4 keeps each run and each check's end; slice-047h will keep each test's time | close, as slice-047h's      |
| 225  | one report over every check                | `dalbo runs <run>` lists every check of a run                                          | close                       |
| 246  | AGENTS.md lets cl-albo1 run a git write    | cl-ops1 runs a landing's since; the rest stays devalbo's to say go to                  | close                       |
| 272  | property tests out of `pnpm check`         | still in it; a hand-off no longer runs the whole of it                                 | close, and they stay in     |

## Looked at, and still open

Items 20, 86, 91, 129, 130, 134, 135, 142, 145, 168, 172, 181, 217, 304, 310, 322, 324, 335 and 348 are each still so in the code.
