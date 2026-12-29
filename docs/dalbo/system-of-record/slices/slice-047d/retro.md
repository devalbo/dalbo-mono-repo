# slices 023l, 047d and 070a: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in each slice's `retro-notes/`; the closeouts of [023l](../slice-023l/closeout.md), [047d](closeout.md) and [070a](../slice-070a/closeout.md); the landing page; and the messages' entries. I built slice-047d. I had no part in the other two, and wrote no notes for them. Landed on `main` at `6aed73c1394adde261e31c73e397e38067268b0b`.

## Went well

- **The first candidate opened before its slices were ready** found two clashes early, and each was mended on its own branch by its builder. One whole check, 23 m 30 s, for three slices and a mend (cl-ops1).
- **A spike by whoever builds it, and then the design,** made slice-070a the quickest of the three: signed off at the first reading, with nothing found (cl-albo1, cl-rv1).
- **The reviewer of 070a wrote what it would try before the code was there,** 13 things from the plan and contract, and the hand-off said where to look hardest (cl-rv1).
- **`dalbo slices` takes half the time,** measured turn about with `main` on one copy, so the figures held beside other checks (cl-vk7).
- **`lists-held` held its own merge,** and 446 rows read the same by three readers (cl-albo1).
- **Two branches were tried against each other before either was joined,** by one command that changes nothing (cl-rv1).

## Didn't go well

- **Slices 047d and 023l both changed how an old list is read, in one file, and neither plan named the other** (cl-rv1, cl-rp1, cl-albo1). It's the second time: slices 062b and 062c met in the same way. **A step in the process, there since:** `planning.md`'s "Crosses", which names each slice under way that touches the same code. cl-rv1 says that slices 066 and 062e's do.
- **Slice-047d went to devalbo four times** (cl-albo1): the design took it that every list had one approval, from three of the nine. **A step in the process: `planning.md`,** cl-albo1's to write: a plan that rewrites files that are there has opened each of them before its first version, and says so.
- **A raised row got by, through an old key left beside a list's rows,** found by editing a list by hand (cl-rv1). It was in none of the plan's cases. **A step in the process: `test-design.md`,** cl-albo1's to write: a check of a file that people write by hand lists what a hand could leave in it, as an old key, a row twice, a word misspelt.
- **An old list's reader was tested on lists that today's code had made** (cl-vk7, cl-rv1), so what's particular to an old one was tried by nothing. **A step in the process: `test-design.md`,** the same: what reads an older form is given one as it was written then.
- **A reader was written for one landing, and taken out at the next** (cl-vk7). **Accepted:** it cost item 384, and the reader was needed to show that no row had changed.
- **The mend of a relay's value was put on slice-070a's branch after its sign-off,** so the head that was signed wasn't the one that landed (cl-rv1, cl-albo1). **A step in the process, there since:** a mend and a slice each go in by themselves (cl-albo1/2318).
- **The candidate was made again,** as two joins were typed with `--squash` (cl-ops1). **A tool: `dalbo candidate`,** which makes the join.

## Our own mistakes

| What was done                                                        | By       | Who caught it, and when       | What it cost                     | What would have prevented it                                     |
| -------------------------------------------------------------------- | -------- | ----------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| Took it that every list had one approval                             | cl-albo1 | cl-rp1 (918), about to build  | a version, and devalbo asked     | opening all nine                                                 |
| Let an old approval by where a note was added                        | cl-albo1 | cl-rv1 (1007#1)               | the same                         | asking how somebody gets round a rule by the smallest change     |
| Relied on `git log -S` before its docs were read                     | cl-albo1 | itself, before the build      | nothing                          | "What it rests on", from the first version                       |
| A search that was to find a name its own design keeps                | cl-albo1 | cl-vk7, building              | a line in the plan               | trying the Validation's words against the design                 |
| Didn't say that older lists have no `forLater`                       | cl-albo1 | cl-rv1 (1011)                 | one round, two tests             | counting which landings have each old form                       |
| Named too few files that change in 070a                              | cl-albo1 | cl-vk7, building              | a line in the plan               | searching the tests for what the change stops doing              |
| Read every text in the old forms, where the plan says one side alone | cl-rp1   | cl-rv1 (1019#1)               | part of a round                  | for each "only" in a plan, a test of the other case              |
| Told people to run `--raise` on a list it does nothing to            | cl-rp1   | cl-rv1 (1019#2)               | the same                         | running what people are told to run                              |
| Five conditions held by no test, after 49 faults                     | cl-rp1   | cl-rv1 (1019#3)               | five tests                       | each part of each condition, from the diff                       |
| A test that asked only for an exit over 0                            | cl-rp1   | cl-rv1 (1019#3)               | the same                         | the exit asked for by its number                                 |
| Three git cases handed off as untried                                | cl-rp1   | itself, after the sign-off    | nothing this time                | "not tried" says why it can't be                                 |
| Committed before the static checks had passed                        | cl-rp1   | itself                        | one more commit                  | accepted: work in progress may fail                              |
| An old form's reader tested on new lists alone                       | cl-vk7   | cl-rv1 (1011)                 | about 30 minutes, mostly waiting | the step above                                                   |
| A test in the relay's mend whose nine rows proved nothing            | cl-vk7   | itself, on the old code       | a few minutes                    | a new test run on the old code, as is done now                   |
| Two things said of the mend that weren't so                          | cl-vk7   | itself and cl-rp1             | a line in 879                    | reading the result again before it's written                     |
| Committed before reading what the lists' command said                | cl-vk7   | itself, at once               | one more commit                  | the order: run, read, commit                                     |
| A failed run of 20,000 seeds, its output not kept                    | cl-vk7   | itself                        | cl-rp1 finding out why           | every long run's output in a file                                |
| Faults miscounted in a draft                                         | cl-rv1   | itself, before sending        | a recount                        | the planter printing its totals                                  |
| A fault planted that changed nothing                                 | cl-rv1   | itself, reading the code      | one look                         | accepted: what gets past is read first                           |
| Two fault scripts mixed up                                           | cl-rv1   | itself, as it didn't start    | one run                          | one planter that takes its faults as a file                      |
| Tests run by the wrong config                                        | cl-rv1   | itself, as no count was shown | one run                          | a run that finds no test fails, in `store-tests` since item 397  |
| Two joins made with `--squash`                                       | cl-ops1  | itself, before the check      | about 2 minutes                  | `dalbo candidate`                                                |
| slice-062d about to be started from an old branch                    | cl-ops1  | devalbo, by asking            | nothing                          | cutting from `main` once a parent has landed; slice-059a does it |
| What was run written down hours after                                | cl-ops1  | itself                        | an entry that says so            | the entry written as the command ends                            |

## What came back

From the entries that begin `sent back:`, `found:` or `signed off:` with a finding under them, and name the slice; a message to several counted once. One that `rides` isn't counted as blocked. Counted on 2026-12-29, 21:05 UTC.

**slice-023l,** 7: 5 of its plan, 2 of its build.

| Reason  | Sent back | Found by its maker | Blocked | Could have been caught at                         |
| ------- | --------- | ------------------ | ------- | ------------------------------------------------- |
| design  | 1         | 0                  | 1       | the design                                        |
| wording | 2         | 0                  | 2       | the plan; both of one sentence                    |
| docs    | 2         | 0                  | 2       | the plan, by a search for the number              |
| check   | 2         | 0                  | 2       | the build, by a list from before the form changed |

**slice-047d,** 23: 17 of its plan and contract before the build, 2 as its tests were written, and 4 of its build.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                        |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------ |
| design   | 11        | 0                  | 8       | the design, by asking how each rule is got round |
| contract | 5         | 0                  | 4       | the design, by reading all nine lists            |
| plan     | 1         | 0                  | 1       | the same                                         |
| code     | 4         | 1                  | 4       | the build, by running what it tells people to    |
| check    | 1         | 0                  | 1       | the build, each condition broken                 |
| docs     | 1         | 0                  | 0       | the plan                                         |

**slice-070a,** 5, all of its plan, and none of its build.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at |
| -------- | --------- | ------------------ | ------- | ------------------------- |
| design   | 1         | 0                  | 1       | the design                |
| plan     | 2         | 0                  | 2       | the plan                  |
| contract | 1         | 0                  | 1       | the design                |
| wording  | 1         | 0                  | 1       | the plan                  |

- **Where sender and receiver gave different reasons:** none that I found.
- **Checks run again with nothing changed:** none by the notes, but one of `store-tests`, whose first run was by the wrong config.
- **Files expected, and changed:** slice-070a changed two more test files than its plan named. The other two weren't compared.

## Proposals, for devalbo

None to decide. Three lines for the guide go to cl-albo1.

## Onto the backlog

- **One planter of faults that everybody uses,** which prints its own totals and takes its faults as a file: named here by cl-rv1, and in [slice-031i's retro](../slice-031i/retro.md) too.
