# slice-031h4's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1, who reviewed it,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-vk7's and mine; cl-rv1 read its design, and I found no note of its), `closeout.md`, the landing page and the messages' entries. Landed on `main` at `428ba2045baf07c67236b51fc2c4d6c4dbb5beca`; [slice-003a4's retro](../slice-003a4/retro.md) has the landing.

## Went well

- **What was tried was kept in the idea's tables,** so the plan rested on a real run with 9 workers (cl-albo1).
- **A test that failed once was looked into then and there:** macOS still answers for a program that has ended, and the test asked by its pid (cl-vk7).
- **The review's three finds were mended the same evening** (cl-rp1).

## Didn't go well

- **A new limit had to be let off in 32 tests that weren't about it** (cl-vk7). **Accepted:** one setting does it, and they say so.
- **What a refusal tells somebody to copy wasn't tested,** where all that the rule did was (cl-rp1). **Accepted:** three tests hold it now, and planting found it.
- **A change to the record was tested in memory and not on SQLite** (cl-vk7). **A question for devalbo: my ask 56, 2.**
- **What done means was agreed at seven points before anybody asked how soon it was wanted** (cl-albo1). **Accepted:** four were enough, and the others have places to go.

## Our own mistakes

| What was done                                         | By       | Who caught it, and when    | What it cost       | What would have prevented it                         |
| ----------------------------------------------------- | -------- | -------------------------- | ------------------ | ---------------------------------------------------- |
| Three points designed as far as an idea, then put off | cl-albo1 | cl-ops1                    | that work, for now | asking what the smallest part is that helps          |
| A landing that's alone kept all 13 workers            | cl-albo1 | devalbo, by asking about 9 | a version          | working out what the next one to come would wait for |
| Changes to the record counted in memory alone         | cl-vk7   | cl-rp1, by a planted fault | one more hand-over | one list of cases, asked of both                     |
| A refusal's words said less than the code had seen    | cl-vk7   | cl-rp1, reading it         | the same hand-over | accepted: only a reader sees what words leave out    |

## What came back

From the entries that begin `sent back: slice-031h4`. **The design, two messages, five finds, all blocking:** two of plan (cl-rv1), two of design and one of contract (cl-vk7).

**The build, one message, four finds:**

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at  |
| ------ | --------- | ------------------ | ------- | -------------------------- |
| check  | 3         | 0                  | 3       | the build, by planting     |
| docs   | 1         | 0                  | 0       | a question, answered       |
| flake  | 0         | 1                  | 0       | when that test was written |

- **Checks run again with nothing changed:** none that was kept.

## Proposals, for devalbo

My ask 56: taken by devalbo, 2026-12-29 (UTC), and in `test-design.md`.

## Onto the backlog

- Nothing new.
