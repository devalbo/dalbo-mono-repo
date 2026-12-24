# slices 023e and 023e1: their retro

**Written 2026-12-24 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's and cl-vk7's), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `643fbf143f5754b3095893fbb5fef6fe8e8d7005`.

## Went well

- **The two landed as one commit,** so `main` never had one that fails its own check, on the first whole check (cl-ops1, cl-vk7).
- **bfg's checks were copied, then fitted,** and every finding put right before the land, so both began at none (cl-albo1).
- **Closed sets are found by the syntax tree and not by text.** slice-047c goes the same way (cl-vk7).

## Didn't go well

- **A change was made to a signed branch, and no message named it** (cl-vk7). **Planned, part of it:** slice-003b, whose hand-offs and sign-offs are at a head. It should list the commits since the last sign-off, with who has read each.
- **The guide's words waited nine minutes after the land, till they were asked for** (cl-albo1). **No feature:** the landing's message names the words that wait, which is cl-ops1's and cl-albo1's to do.
- **15 rows of the smells' list went up by 59,** both slices being older than the list (cl-vk7). **No feature:** devalbo's rule since, that no slice begun from now raises one.
- **devalbo's "yes" was in the land's commands before they'd given it** (cl-rp1). **Planned:** slice-003c, `dalbo candidate land`, given their words as it's run.
- **Conflicts with the other candidates were found by hand** (cl-ops1/539). **Planned, all of it:** the conflict finder.

## Our own mistakes

| What was done                                      | By      | Who caught it, and when          | What it cost     | What would have prevented it                           |
| -------------------------------------------------- | ------- | -------------------------------- | ---------------- | ------------------------------------------------------ |
| Changed a signed branch, and didn't give its hash  | cl-vk7  | cl-rp1, reading the merge        | one more reading | slice-003b, once it lists the commits since a sign-off |
| Left the guide's words unmentioned as it landed    | cl-vk7  | cl-rp1, at the closeout          | two messages     | no feature                                             |
| Wrote devalbo's answer into the commands too early | cl-ops1 | cl-rp1, before devalbo was asked | two messages     | slice-003c                                             |

## What came back

By the entries that name either slice, from the plan's first reading to the land.

| Reason  | Sent back | Found myself | Blocked | Could have been caught at                                              |
| ------- | --------- | ------------ | ------- | ---------------------------------------------------------------------- |
| design  | 4         | 2            | 3       | the plan: tried on `main` first, it shows the ring and the cached link |
| plan    | 1         | 2            | 1       | the plan                                                               |
| code    | 1         | 1            | 1       | the build: a link in the wrong case, planted                           |
| check   | 2         | 0            | 1       | the cases, written before the build                                    |
| docs    | 1         | 2            | 1       | the hand-off                                                           |
| wording | 1         | 0            | 0       | can't tell                                                             |
| flake   | 0         | 1            | 0       | can't tell                                                             |

- **Where sender and receiver gave different reasons:** none seen.
- **Checks run again with nothing changed:** not kept.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

None. Each thing above is planned, or has its rule or its owner.

## Onto the backlog

- **slice-003b** lists the commits since the last sign-off: cl-albo1's to put there, from here.
