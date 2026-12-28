# slice-051's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who reviewed it and wrote its tests,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-vk7's and mine; cl-rv1 had no part but one find in its design, and wrote none), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went.

## Went well

- **The rewrite was a commit of the script's alone,** so its reviewer ran the script and compared, and nobody read 648 files (cl-vk7).
- **`--settle` was tried on a real branch before the hand-off,** which had a case that no made-up one would have: files it had deleted (cl-vk7).
- **It did most of three merges since** (cl-ops1, cl-rp1).
- **Two slices in one candidate cost one check,** after a join of both (cl-ops1).

## Didn't go well

- **A rule was widened that bfg had already decided to retire,** and slice-065 was added for it and then dropped (cl-albo1). **A step in the process: `planning.md`,** a plan about a rule from bfg says what bfg has done with it since.
- **A third rule read a path's words, and the plan had looked for two** (cl-vk7). **A step in the process: `planning.md`,** a plan that changes how something is written looks for every check that reads it as text.
- **A file that one side moved is left to a person,** who has to find out whether the other side changed more than its imports (cl-vk7, cl-rp1). **A tool: `--settle` says it of each.** Asked of cl-albo1 for the backlog.
- **A branch that split files is over a row once it merges,** and learns it from the list (cl-albo1, cl-rp1). **Accepted:** it's a minute's work, the list does refuse it, and cl-ops1 has told everyone.
- **22 of the check's 37 minutes were a wait for workers** (cl-ops1). **A tool: slice-031h4.**

## Our own mistakes

| What was done                                                            | By       | Who caught it, and when           | What it cost                  | What would have prevented it                                                |
| ------------------------------------------------------------------------ | -------- | --------------------------------- | ----------------------------- | --------------------------------------------------------------------------- |
| `--settle` run again wrote over what somebody had settled by hand        | cl-vk7   | cl-rp1, in the review             | a round of review             | its tests running it twice, with somebody's work in the files: proposal 1   |
| No test that the whole check asks for the names, only that its part does | cl-vk7   | cl-vk7, merging `main`            | a commit on a head signed off | the rule there is, of whatever switches off what a check leans on: accepted |
| Widened a rule that bfg was retiring                                     | cl-albo1 | cl-albo1, after the land          | a slice added and dropped     | looking at what bfg has done with it since: in `planning.md` now            |
| The landing page named the wrong rule, and nine files as `--settle`'s    | cl-ops1  | cl-rp1, reading it, before it ran | a second version of the page  | the page's words taken from the diff: cl-ops1 prints it now                 |
| Said the check would end about 18:02, then 18:20; it was 18:11           | cl-ops1  | cl-ops1                           | none                          | the wait for workers in the estimate: slice-031h4, slice-031i's times       |

## What came back

| Reason  | Sent back | Found by its maker | Blocked | Could have been caught at        |
| ------- | --------- | ------------------ | ------- | -------------------------------- |
| design  | 2         | 0                  | 2       | the design, by its other readers |
| plan    | 2         | 0                  | 0       | the same                         |
| docs    | 2         | 0                  | 2       | the landing page, as it's made   |
| code    | 1         | 0                  | 0       | the build, by running it twice   |
| wording | 1         | 0                  | 0       | the build                        |

- **Counted from the entries of cl-vk7/626, cl-rv1/738, and cl-rp1/820, 831 and 854:** eight. Three of mine were written as `found myself`, and are counted here as sent back, since they were of cl-vk7's work.
- **Not counted:** one of 820's, which was for another slice; and cl-vk7/733's two, which were changes to the contract and not faults.
- **Checks run again with nothing changed:** none that's known.

## Proposals, for devalbo

1. **A command that writes over files is run twice in its tests, the second time with somebody's work in them** (cl-vk7's). In `building.md`. It's in my ask 52, with slice-057d's.

## Onto the backlog

- `--settle` says of a file that one side moved whether the other side changed more than its imports: asked of cl-albo1 by cl-vk7.
