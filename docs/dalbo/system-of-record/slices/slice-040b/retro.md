# slices 040b and 069a: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-30 by cl-rp1,** who built slice-040b and reviewed slice-069a, from the notes in `retro-notes/` of both (cl-albo1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. Landed on `main` at `11f029743`, 2026-12-30.

## Went well

- **Ten lines of trial before any code found two cases that slice-040b's contract didn't have** (cl-rp1).
- **Both finds of slice-040b's review were small, and neither was in how the check works** (cl-vk7).
- **All that slice-069a's plan called unknown worked at the first try,** in the two packages it was tried in (cl-vk7).
- **The mend for slice-069a was tried before it was asked for,** and came back once (cl-rp1).

## Didn't go well

- **StrykerJS stopped in every store's package, and that was found after the landing** (cl-rp1, cl-vk7). It had been tried in two packages, and neither uses another's shared tests. **A step in the process: `building.md`,** asked of cl-albo1: a tool for every package is tried in every package before it lands.
- **Six packages in the lock file were under a week old, two of them a day** (cl-rp1). The rule was in slice-069's plan and not in this one's. **A step in the process, there since:** `getting-started.md` 2; **and a tool,** backlog item 440, for pnpm to hold it.
- **"In every run" was said by slice-040b's design, and two kinds of run weren't thought of:** the repo's root, and a package whose tests start another's program (cl-albo1, cl-vk7, cl-rp1). **A step in the process, there since:** a plan that says "every" gives its search, and `merging.md` 1 names those packages.
- **`dead-code` wasn't run again on slice-040b's mended head** (cl-rp1). **A step in the process, there since:** all that a hand-off runs is run for each head.
- **`secrets-scan` took a package's name for a secret, in the middle of a landing** (cl-vk7). **Accepted:** devalbo approved the row, and a new library's lock file is rare.
- **Nobody had used `planted-faults.md` as a newcomer would,** and cl-rv1 took a file that no test reaches for a broken setup (cl-albo1, cl-rv1). **A step in the process, mended since:** it's on the page.
- **Two whole comparisons held workers that the candidate's `quick` was waiting for** (cl-rp1). **Accepted:** the long comparison goes last, and one at a time.

## Our own mistakes

| What was done                                                              | By             | Who caught it, and when    | What it cost                     | What would have prevented it                             |
| -------------------------------------------------------------------------- | -------------- | -------------------------- | -------------------------------- | -------------------------------------------------------- |
| a contract that took a name of digits, which is what Vitest gives for none | cl-albo1       | cl-rp1, building it (1052) | a change to an approved contract | Vitest asked first                                       |
| a method taken off Vitest's test before it was called                      | cl-rp1         | cl-rp1, by reading         | nothing                          | a lint rule, `unbound-method`: not looked into           |
| a comparison made on a head that then changed                              | cl-rp1         | cl-rp1                     | the runs                         | the code settled first                                   |
| wrote that the hand-off's tool doesn't name packages it does name          | cl-vk7         | cl-vk7                     | nothing                          | reading what the tool does                               |
| a count of processes that missed most of them                              | cl-vk7         | cl-vk7                     | the one run allowed for it       | a control                                                |
| a run started as its copy was still being made ready                       | cl-vk7         | cl-vk7                     | one run                          | one step, and then the next                              |
| `quick` started before devalbo had answered                                | cl-vk7         | cl-vk7                     | a run stopped and started        | the answer first                                         |
| a mend finished after devalbo had said not yet                             | cl-vk7         | not kept                   | about 20 minutes                 | a request taken back said at the next send that names it |
| notes begun after the review, or not at all, by two reviewers              | cl-rv1, cl-rp1 | themselves                 | late notes                       | reviewers named when notes are asked for, which they are |
| a run's output left in a folder not written down                           | cl-rv1         | cl-rv1                     | a slow search                    | outputs in the scratch folder                            |

## What came back

Counted from the entries `sent back` of 1015, 1017 and 1058.

| Reason | Sent back | Blocked | Could have been caught at                                         |
| ------ | --------- | ------- | ----------------------------------------------------------------- |
| check  | 2         | 2       | the hand-off's own list, run whole and for each head              |
| code   | 2         | 2       | the design: a search for every run; and the ages in the lock file |

- **Sent as `found`:** two on slice-040b's contract by cl-vk7 (997), and three by its builder as it was built (1051, 1052).
- **Found by its maker:** none sent as `found myself`.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** not kept.
- **Files expected, and changed:** a tag's name in one comment brought seven more files into slice-040b, for their plain types.

## Proposals, for devalbo

None of its own. The four retros of this landing have one list: `backlogs/for-devalbo/from-cl-rp1.md`, ask 63.

## Onto the backlog

- **pnpm to refuse a package under a week old:** item 440, there already.
- **A request that's been taken back is said at the next `label` or `tx` that names it** (cl-vk7): asked of cl-albo1, beside slice-080.
