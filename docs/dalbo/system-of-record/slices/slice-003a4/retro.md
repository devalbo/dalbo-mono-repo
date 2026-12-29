# slice-003a4's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1, who reviewed it and wrote its scenarios,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-vk7's and mine; cl-rv1 read its design, and I found no note of its), `closeout.md`, the landing page and the messages' entries. Landed on `main` at `d79968efbd1e59bf4cb6863c11252b2b6efae699`.

## Went well

- **A log on this computer in place of rows in the store,** devalbo's idea, took the migration out whole (cl-albo1).
- **A run is kept as it's told,** so one that was killed is still there, and `dalbo runs` says it never ended (cl-vk7).
- **The daily's failures got their first tests,** found missing by the builder as that code was changed (cl-vk7).
- **Changing the group as slice-033d2 came back** let three signed slices land that night, for one join made again (cl-ops1).
- **The check took 30 minutes, as estimated,** where the last took 56 (cl-ops1).
- **The landing page's reader found that `AGENTS.md` was to send everybody to a page not committed yet** (cl-ops1).

## Didn't go well

- **The design went to eleven versions, with devalbo's yes asked four times** (cl-albo1, cl-rp1). Three changes came from outside it. **Accepted:** a design that needs a migration asks devalbo first whether one is wanted now, and cl-albo1 does.
- **A `DALBO_CHECK_FOR` that's blank stopped every dalbo command** (cl-vk7, cl-rp1). Neither the builder's tests nor my scenarios had it. **A question for devalbo: my ask 56, 1.**
- **The plan said a run's report keeps something, and the build didn't, and nothing said so** (cl-rp1). **Accepted:** reading each Design number beside the code is what a review is for, and found it.
- **`boolean` by another name came in 13 times, and I signed it** (cl-rv1). **A check: item 357,** which now has a third case.
- **A file that a landing's files name wasn't on `records` yet** (cl-ops1). **A step in the process:** each path is looked up as the landing page is made. cl-ops1 does it, and `merging.md`, section 3, has it.

## Our own mistakes

| What was done                                                                        | By             | Who caught it, and when    | What it cost            | What would have prevented it                              |
| ------------------------------------------------------------------------------------ | -------------- | -------------------------- | ----------------------- | --------------------------------------------------------- |
| The setting put in the shared `config.json`, which an older dalbo refuses whole      | cl-albo1       | cl-ops1 and cl-vk7         | a version               | asking what a dalbo from before does on reading it        |
| `building.md`'s line not written till the landing page was read                      | cl-albo1       | cl-albo1                   | nothing                 | writing the guide's words as the plan is approved         |
| A setting tried set and not set, and never blank                                     | cl-vk7, cl-rp1 | cl-rp1, in the review      | one more hand-over      | three cases for each variable                             |
| The README said that the exit tells a pass, where a check's word and exit can differ | cl-vk7         | cl-rp1, in the review      | the same hand-over      | accepted: it's what a reader of the docs is for           |
| 13 uses of `ReturnType<typeof Boolean>` signed off                                   | cl-rp1         | cl-rv1, after the land     | a mend still to be made | a search for types by another name, till item 357 does it |
| The landing page named a guide page that wasn't on `records`                         | cl-ops1        | cl-albo1, reading the page | nothing                 | each path looked up on the branch it points to            |
| The worker record read by SQL at each poll                                           | cl-ops1        | devalbo                    | nothing that was kept   | `dalbo view checks`, slice-046f1, built and in its checks |

## What came back

From the entries that begin `sent back: slice-003a4`; one written another way isn't counted.

**The design, six messages, 23 finds:**

| Reason   | Sent back | Blocked | Could have been caught at         |
| -------- | --------- | ------- | --------------------------------- |
| design   | 10        | 6       | the design, which is where it was |
| contract | 8         | 7       | the same                          |
| plan     | 3         | 1       | the same                          |
| wording  | 2         | 0       | the same                          |

Three readers of its first new version found the same two things each: a run with uncommitted files kept as its commit's pass, and a pass that didn't look at each stage.

**The build, one message, three finds:**

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at     |
| ------ | --------- | ------------------ | ------- | ----------------------------- |
| code   | 1         | 0                  | 1       | the scenarios, which I wrote  |
| docs   | 1         | 0                  | 1       | the build                     |
| plan   | 1         | 0                  | 1       | the hand-off                  |
| check  | 0         | 1                  | 0       | slice-031e, where the gap was |

- **Checks run again with nothing changed:** not kept.

## Proposals, for devalbo

My ask 56, one ask for the three retros of this landing: three steps, each taken by devalbo, 2026-12-29 (UTC), and in `test-design.md`.

## Onto the backlog

- The 13 uses of `ReturnType<typeof Boolean>`: item 368, its sixth; and item 357, its third case (cl-albo1/2247).
