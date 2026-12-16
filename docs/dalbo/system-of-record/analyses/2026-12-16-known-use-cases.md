# Known use cases, from what's been run and done by hand

devalbo, 2026-12-16: "review our development history to see if there are "known use cases" based on conversation or
command sequences strung together". By cl-vk7, for backlog item 147 (the Gherkin guide's rule 12: a use case's
`Given`s drive to the state, its `When` is what's tested).

**Sources:** every `commandRan` row in the JSON store's day logs (`store/days/`, 2026-12-14 to 16: 134 runs; the
recording began with slice-013a, so nothing earlier is there), grouped by runs within five minutes of each other; and
[`by-hand.md`](../by-hand.md), 1,408 entries from 2026-12-11, tallied by command. Not read: other clankers' transcripts
(not mine to read unasked). Counts are of what's recorded; a sequence's "times" is how often it shows in those three days.

## Built commands strung together

| Use case                                   | The commands, in order                                                                                                                                                                                                                                    | Seen                                                   | Its `When`s, each a scenario                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------- |
| **Starting a slice**                       | `slice start <slice> --plan-from <draft> --onto <branch> --short <name>`, then `slice set <slice> --state building [--owner <agent>]`                                                                                                                     | 6 times (012b, 017, 022a, 022b, 022c, 016a)            | the start; the set to building after it        |
| **Starting a slice in halves**             | `slice start <slice>`, `slice assign <slice> <agent>`, `slice add --purpose implementation/verification/reconciliation --parent <slice>` (three), `slice start <slice>.verification`, `.reconciliation`, then a `slice set --state building --owner` each | once, whole (012a, 12-15 12:56 to 13:05), 13 commands  | the purpose add; the purpose start             |
| **Splitting work into slices**             | `slice add --name <whole>`, then `slice add --parent <whole> --name <part>` each, then `slice assign <part> <agent> --note "builds it, … reviews"` each                                                                                                   | 4 times (016, 012's three, 022's three, 022a and 022c) | the add with a parent; the assign with a note  |
| **Landing a slice**                        | `slice set <slice> --state landed-on-main`, its halves each `slice set <slice>.<purpose> --state landed-on-parent --because "<where it merged>"`, then `facts export <zip>`                                                                               | 6 times; halves set one by one, 3 to 14 lines a time   | the land; each half's set; the export after    |
| **Putting the record right from a report** | a run of `slice set` lines, one `--because "re <agent> msg N"` for all (12-15 14:39: 14 lines from cl-rv1 msg 115)                                                                                                                                        | 3 times                                                | each set, its `--because` kept                 |
| **Finding where you are**                  | `slices --owner <you>`, `slices`, `help` (cl-rv1: `slices --owner`, `usage --agent`)                                                                                                                                                                      | at most session starts and each hand-off               | each read                                      |
| **A refusal, its advice followed**         | `slices` refused `STORE_MISSING`, `facts copy`, `slices`; `slice start` refused `PLAN_INVALID`, the plan put right, `slice start`                                                                                                                         | once each                                              | the run after the advice (the guide's rule 11) |

## Done by hand, by how often

From `by-hand.md`, by command as typed: `ping` 1,022 and `poll --self` 389 (with `ping --self` and `poll`, about 1,445);
`slik` to an agent, about 240; `daily` 6; `candidate build` 6, `candidate land` 2; `reconcile` 9; `handoff` 7; `review`
4; `inbox` 4; `retro` 2; `next` 2. Together they're the slice's lifecycle and the messages around it:

- **Being polled:** `poll --self`, the messages addressed to you read, done, and the message on written (`slik`). By far the
  most done by hand.
- **A slice from hand-off to land:** `handoff`, `review`, `reconcile`, `candidate build`, `candidate land`, `retro`: the
  guide's merging process, each step a command by hand.
- **The day's summary:** `daily`.

These have no code to test yet; their scenarios are written when each is designed (the Gherkin guide's rule 10).

## What the sequences show about the commands

- **A start is always followed by a set to building:** six of six, sometimes by the builder and then again by devalbo
  (022b at 03:24 and 03:54). `slice start` could set it.
- **A note alone is refused:** `slice set <slice> --note "…"` was refused `NOTHING_TO_SET` twice (12-15 12:54, 23:00),
  each followed by `slice assign <slice> <agent> --note "…"`, the same note through another command.
- **The halves are set one line each,** the same `--because` on every line: a slice's halves landing is one act written
  three to fourteen times.
- **A land is followed by an export,** for the closeout's evidence.
- **Commands tried that didn't exist:** `slice view` and `help slice`; the second is `slice --help` since slice-016a.

## For item 147

The first use cases to write as scenarios, on what's built: starting a slice, splitting work into slices, landing a
slice, and a refusal's advice followed. Each `Given` reaches its state through the commands before it in the table;
each `When` is one of the last column's.
