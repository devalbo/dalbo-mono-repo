# slices 056, 057g and 057h: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-30 by cl-rp1, who built all three,** from the notes in each slice's `retro-notes/` (cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. cl-albo1 has none for these. Landed on `main` at `11f029743`, 2026-12-30.

## Went well

- **About 1,800 places in slice-057h were changed by program and some 190 by hand,** and no test's meaning with them (cl-rp1).
- **Each codemod's commit could be made again, the same to the byte,** 25 of them and then 33, so the reviews read only what was done by hand (cl-vk7).
- **The whole sequence was tried first in a throwaway clone,** which showed the names it needed and the blocks to split before anything was committed (cl-rp1).
- **A find that came with its test was mended in one commit** (cl-vk7).
- **slice-056's answer to a find of four tasks was a test that asks it of every task** (cl-rv1). It caught `starts-git` at the merge.

## Didn't go well

- **The plan's commands didn't run as they were written, twice in one day:** `await-alone`'s two length options were left out in slice-057g, and again in slice-057h (cl-vk7). **A step in the process: `building.md`,** asked of cl-albo1: a plan that says its commits can be made again has its commands run once, as written, before the hand-off. slice-057i's were, and cl-vk7 made its 26 again.
- **A find in one of two slices built alike wasn't looked for in the other** (cl-rp1). **A step in the process, there since** the same day.
- **A line changed by hand had no fault planted in it** (cl-vk7, cl-rp1). **A step in the process, there since:** ask 57's rules have it.
- **Four checks could pass from the cache with their config broken:** four of the root's tasks load the lint's config and didn't name `/package.json` (cl-rv1). **A question for devalbo: ask 63, 5,** since slice-066a had the same with another file.
- **"Nothing uses this" was said from one branch, and a slice still open used it** (cl-rp1). **A step in the process, there since:** each open branch is looked in.
- **`await-alone` and the lint counted different places,** 121 more by the codemod, and nobody who reviewed it had set one beside the other (cl-rp1). **A step in the process: `packages/codemods/README.md`,** asked of cl-albo1: a codemod is held to the count of the rule it serves, in its own tests.
- **The codemod measures a function before the formatter breaks its lines,** so it named one of seven that came too near their length (cl-rp1). **Accepted:** the static checks name them in seconds, and a trial in a clone shows them first.

## Our own mistakes

| What was done                                                                   | By     | Who caught it, and when              | What it cost                     | What would have prevented it                            |
| ------------------------------------------------------------------------------- | ------ | ------------------------------------ | -------------------------------- | ------------------------------------------------------- |
| a wrong time given for devalbo's words                                          | cl-rp1 | cl-rp1                               | a correction                     | the session's own file, which `said-at.ts` doesn't read |
| packages cleaned by the alphabet, not in the order cl-ops1 had asked            | cl-rp1 | cl-rp1, reading a message again      | 79 places done early             | the order written in the plan when it was given         |
| a test with a condition in it, committed before the counts were run             | cl-rp1 | `lint-counts`                        | one commit more                  | every static check before each commit                   |
| the first trial run without the two options it refuses to go without            | cl-rp1 | cl-rp1                               | one run                          | its words on the screen, and not in a file              |
| a reason in a plan that wasn't true                                             | cl-rp1 | cl-rp1, before the hand-off          | nothing                          | read again, which is how it was seen                    |
| 34 commits told to devalbo, and it was 33                                       | cl-rp1 | not kept                             | nothing                          | counting them                                           |
| the unit tests run once after three codemods, and not between                   | cl-rp1 | cl-rp1, said at the hand-off         | nothing                          | the plan's Validation read as each step ends: ask 63, 2 |
| a test run on files that then changed                                           | cl-rp1 | cl-rp1                               | one run                          | a copy of a commit                                      |
| one task mended, and the others that load the same file not looked for          | cl-rp1 | cl-rv1's review                      | a round                          | a search of every task, which is the test now           |
| a file moved, and the docs not searched for its path                            | cl-rp1 | cl-rv1's review                      | a line for cl-albo1              | that search                                             |
| integration tests run with a throwaway `HOME`, so the right code failed as well | cl-rv1 | cl-rv1, by the run on the right code | about a minute                   | the right code first, which is how it was seen          |
| no notes begun at the start of a review                                         | cl-vk7 | cl-vk7                               | what wasn't sent then isn't kept | `building.md` 1                                         |

## What came back

Counted from the entries `sent back` of 1069, 955 and 966. All six blocked.

| Reason | Sent back | Blocked | Could have been caught at                                       |
| ------ | --------- | ------- | --------------------------------------------------------------- |
| docs   | 4         | 4       | the hand-off: commands run as written, and the docs searched    |
| check  | 2         | 2       | a planted fault in the line changed; and a search of every task |

- **Found by its maker:** none sent as an entry.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** two runs that ran nothing, a minute each.
- **Files expected, and changed:** slice-056's `featureWorld.ts` was to get shorter and got longer, so one part more was moved.

## Proposals, for devalbo

All in one list, with those of the other three retros of this landing: `backlogs/for-devalbo/from-cl-rp1.md`, ask 63. From here: its 5, and part of 2.

## Onto the backlog

- none.
