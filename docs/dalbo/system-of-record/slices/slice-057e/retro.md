# slice-057e's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-vk7's and mine; cl-rv1 had no part of its own, and wrote none), `closeout.md`, the landing page and the messages' entries. Landed on `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d`, with slice-062a, whose retro has what went wrong in the landing.

## Went well

- **Faults were planted before the hand-off,** as slice-057d taught, and four gaps were closed by the builder (cl-albo1, cl-rp1).
- **The old code and the new were asked the same things,** by the builder and again by the reviewer, so the review could go to what no test held (cl-vk7, cl-rp1).
- **Every test was asked for at once, each written and tried,** and one hand-over took them all: a round shorter than slice-057c (cl-vk7).
- **Its review found one that mattered:** a full example row with a value missing passed as an empty one, where `main` refused it. It was new in this slice (cl-vk7).

## Didn't go well

- **The first whole check failed on two finds of the builder's,** with only some static checks run before it (cl-rp1). **A tool we have: `dailies/static-checks.sh`,** run first since.
- **The builder's 48 faults missed what 83 found,** 22 gaps in files with few or none planted (cl-vk7). **Accepted:** devalbo's answer to ask 52.
- **The plan asked for commits that couldn't be,** source and tests always apart, where a file that moves takes its tests' imports with it (cl-albo1). **Accepted:** `test-design.md` has it right already.
- **Another design was made over files this was moving** (cl-albo1). **A tool: `dalbo view conflicts`,** once it sees designs, as slice-057d's retro has.

## Our own mistakes

| What was done                                                        | By       | Who caught it, and when | What it cost                | What would have prevented it                                            |
| -------------------------------------------------------------------- | -------- | ----------------------- | --------------------------- | ----------------------------------------------------------------------- |
| The whole check begun before every static check had been run         | cl-rp1   | the check               | a whole check               | `static-checks.sh`                                                      |
| One commit with source and tests together                            | cl-rp1   | cl-rp1                  | nothing                     | accepted: said in the plan                                              |
| An example row's missing value let through                           | cl-rp1   | cl-vk7, in the review   | a case and a mend           | the old and the new asked of rows made wrong too                        |
| Source and tests always in commits of their own, planned from memory | cl-albo1 | the build               | two exceptions to explain   | reading `test-design.md`                                                |
| slice-062d planned over files that were being moved                  | cl-albo1 | cl-albo1                | a check of every file named | seeing what's being built there first                                   |
| A wrong line number in a find                                        | cl-vk7   | cl-vk7                  | a line in the next message  | accepted: the find's words were right                                   |
| Nothing run on the head that was signed                              | cl-vk7   | nobody: said in 782     | nothing                     | accepted: each changed line was read, and the builder's check was on it |

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at |
| ------ | --------- | ------------------ | ------- | ------------------------- |
| check  | 4         | 0                  | 4       | the build, by planting    |

- **Counted from the entries of cl-vk7/773:** four, which are 22 gaps.
- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

In my ask 54, with slice-062a's.

## Onto the backlog

- Nothing.
