# slices 064b and 049c: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-31 by cl-rp1, who built 064b and reviewed 049c,** from the notes in each slice's `retro-notes/` (cl-albo1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. `slice-064b.gaps` and `slice-064b.gaps-2` are in it. Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31.

## Went well

- **The cases for `rename` were run on TypeScript's own rename before ours was built,** and were right from the start (cl-rv1).
- **Trials on clones of the real repo found what no test had,** a test that names a moved folder in a string among them (cl-rp1).
- **slice-049c's count came out as the plan's script had it, on the first run,** 78 files in the same 23 pairs (cl-vk7).
- **Counting the plan's imports again by the lint's own rule** found one that its script had missed (cl-rv1).
- **slice-049c's builder made its check stop where a file is nobody's,** which is better than what the plan had (cl-albo1).

## Didn't go well

- **The design of `move` had no lock for two at once, nor a word on a folder half moved** (cl-albo1). The rule that asks for the first was two days old. **A step in the process: `planning.md`,** asked of cl-albo1: a design that changes many files says what happens when it's killed partway and run again, and is read against the guide's rules before it's sent.
- **`move` came back three times, each for a kind of repo that ours isn't** (cl-rp1, cl-vk7): a file at the root, conditions in `exports`, entries that change places. **A step in the process: `test-design.md`,** asked of cl-albo1: a program that runs on any repo has cases from outside ours, listed before it's built.
- **Small faults got by full coverage, planted faults and a review, in both.** StrykerJS found 62 in slice-049c's new check, and some 30 real gaps in `codemods` (cl-vk7, cl-rv1). **A tool, not in use now:** devalbo has set StrykerJS aside till slice-069b. These numbers are for that slice.
- **It came after the sign-off,** so its tests made two more branches, and the landing waited for the second (cl-rv1). **A step in the process, there since:** faults are planted before the hand-off.
- **A fault mended in `move` had a twin in `rename`,** and nobody had looked (cl-rv1, cl-rp1). **A step in the process, there since:** a find in one of two built alike is looked for in the other. It was a rule already, and wasn't followed.
- **46 tests were written to keep three,** as the builder's own had the rest (cl-rv1). **A step in the process: `building.md`,** asked of cl-albo1: a verifier plants faults first, once the builder's tests can be read, and writes what those miss.
- **Four of six finds on slice-049c's plan were of whose a file is** (cl-rp1). **Accepted:** which file belongs where is what the plan was for, and it was read before it was built.
- **A new check has to be named in five places, and one says nothing when it's missed:** `dailies/static-checks.sh`, for the third time (cl-vk7). **A tool, asked of cl-ops1:** it has slice-049c's check now, and still names each by hand. It could read them from `dev-checks.json`, which a check's builder has to write.

## Our own mistakes

| What was done                                                                 | By     | Who caught it, and when     | What it cost                   | What would have prevented it                 |
| ----------------------------------------------------------------------------- | ------ | --------------------------- | ------------------------------ | -------------------------------------------- |
| a second run of `move` over a half-moved folder said all was well             | cl-rp1 | cl-rp1, by a trial          | a mend                         | a killed run in the design                   |
| `move` first saved every file at once, so one could be written over           | cl-rp1 | cl-rp1, on reading it       | nothing                        | two that change places among the first cases |
| two claims in the plan's records that were more than had been seen            | cl-rp1 | cl-rp1, before the hand-off | nothing                        | each claim checked before it's written       |
| the lint's counts not run before setting down two changes                     | cl-rp1 | the static checks           | a commit                       | `static-checks.sh` before each commit        |
| three of its own runs at once, so 14 tests failed                             | cl-rp1 | cl-rp1                      | a run                          | one at a time, which is a rule now           |
| a mend tried only on the cases that had shown the fault                       | cl-vk7 | cl-rp1                      | nothing kept                   | other cases tried too                        |
| devalbo's "only stryker js to finish that slice" passed on as leave to run it | cl-rv1 | devalbo's next words        | a message corrected            | asking what was meant                        |
| 18 new tests told of, where there were 26                                     | cl-rv1 | cl-rv1, the same turn       | a correction                   | counting first                               |
| 43 refused pairs written by guess, where there are 38                         | cl-vk7 | the test's first run        | a minute                       | accepted                                     |
| tests called fully covered from a run that doesn't measure it                 | cl-vk7 | `limits:coverage`           | a commit, and two suites again | the coverage run's own summary               |
| faults chosen for `gaps-2` without looking at which cl-rv1 had planted        | cl-rp1 | devalbo, asking             | some planted twice             | the builder's list read first                |

## What came back

Counted from the entries `sent back` of cl-rp1/1007 and 1028 (the two plans), cl-vk7/1016, 1022 and 1028 (`move` and `rename`), and cl-rp1/1054, 1076 and 1102 (`slice-049c.held`, `slice-064b.gaps` and `slice-064b.gaps-2`).

| Reason   | Sent back | Blocked | Could have been caught at                                            |
| -------- | --------- | ------- | -------------------------------------------------------------------- |
| code     | 7         | 7       | the first tests, with cases from outside our repo; a twin looked for |
| plan     | 7         | 6       | the plan, by the guide's rules, and by each file's owner looked up   |
| contract | 3         | 2       | the plan, the same way                                               |
| check    | 3         | 3       | a fault planted in what each test says it holds                      |
| wording  | 1         | 1       | its advice followed as it's written                                  |

- **Found by its maker:** two, both cl-rp1's: a comment on a line of its own that `rename` didn't tell of, and the twin in `rename`.
- **Not counted above:** what was sent as `found`, and not `sent back`, by readers of the drafts and of early heads.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** one suite of cl-rp1's, above.
- **Files expected, and changed:** the contract of slice-049c is in another folder than the plan had, which had 11 of its 12 places taken.

## Proposals, for devalbo

None from here of its own. This landing's are in `backlogs/for-devalbo/from-cl-rp1.md`, ask 65.

## Onto the backlog

- none. What `move` and `rename` could do next is in [a page of its own](for-the-next-version.md).
