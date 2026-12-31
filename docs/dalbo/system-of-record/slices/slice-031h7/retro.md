# slice-031h7's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-31 by cl-rp1, who reviewed it,** from the notes in `retro-notes/` (cl-albo1's, cl-rv1's and cl-rp1's), `closeout.md` and the messages' entries. Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31.

## Went well

- **The plan was read before any code was written,** and its second box was found to promise more than its mend does. devalbo narrowed it the same hour (cl-rp1).
- **cl-rv1 read who asks for the rows, too,** and saw that one of the plan's two places was no fault (cl-rv1).

## Didn't go well

- **The plan was written, approved and started within minutes,** and its fault was found after that (cl-rp1). **Accepted:** it cost one question, and devalbo wanted the mend in the open candidate.
- **It named a fault in two places from one line of a search** (cl-albo1, cl-rv1). **A step in the process: `planning.md`,** asked of cl-albo1: a plan that names a fault's place says what calls it.
- **slice-031h1 was put up to be dropped before its branch was looked at,** and it had 2,000 lines, built and reviewed (cl-albo1). **A step in the process: `planning.md`,** asked of cl-albo1: a slice's branch is looked at before devalbo is asked to drop it.
- **Its tests didn't compile beside slice-057i, though git joined the two with no clash** (cl-rp1). The branch was cut a little before slice-057i joined. **A step in the process: `merging.md`,** asked of cl-albo1: a mend for the open candidate is handed off with the candidate merged in.
- **"Run it with `HOME` a new folder" isn't enough.** moon looks for its plugin again, and `handoff.py` can't see that `quick` passed (cl-rv1). Below, 1. **A question for devalbo: ask 65, 1.**

## Our own mistakes

| What was done                                                                              | By       | Who caught it, and when             | What it cost                  | What would have prevented it                        |
| ------------------------------------------------------------------------------------------ | -------- | ----------------------------------- | ----------------------------- | --------------------------------------------------- |
| a fault said to be in two places, and a box that promised more than the mend               | cl-albo1 | cl-rp1, by a trial, before the code | a change to an approved plan  | the function round the line read, and what calls it |
| the slice named for three faults, when `main` had two                                      | cl-albo1 | cl-albo1, a minute after            | a name on `main` that's wrong | `main` looked at before `slice add`                 |
| the request for the review named by `--re` in a question about it, so dalbo ended it early | cl-rp1   | cl-albo1                            | nothing                       | `messages.md`, Receiving 3, which has it since      |
| a trial that named a file by its old place, and ran nothing                                | cl-rp1   | cl-rp1                              | one run                       | what ran counted, and not only what failed          |

## What came back

Counted from the entries `sent back` of 1093, and `found` of 1091.

| Reason | Sent back | Found before the build | Blocked | Could have been caught at                                                  |
| ------ | --------- | ---------------------- | ------- | -------------------------------------------------------------------------- |
| check  | 2         | 0                      | 2       | the hand-off, with the candidate merged in; and a fault for each condition |
| plan   | 0         | 1                      | 1       | the plan, by reading what calls the function                               |

- **Found by its maker:** none sent as an entry.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** the one trial above.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

It's in `backlogs/for-devalbo/from-cl-rp1.md`, ask 65, with those of this landing's other retros.

1. **One command that runs something with a home folder of its own, and still finds what it needs:** moon's tools, pnpm's libraries, and the record that says `quick` has passed. By hand it has gone wrong in slices 056, 031h7 and 057o, a different way each time.

## Onto the backlog

- none.
