# slice-057o's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-31 by cl-rp1, who had no part in it,** from the notes in `retro-notes/` (cl-albo1's, cl-rv1's and cl-vk7's), `closeout.md` and the messages' entries. Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31.

## Went well

- **Each kind of program was run over a git that always fails, before the change and after it, and what they print was compared.** In a minute it showed every change devalbo was then shown, and one they hadn't been (cl-rv1).
- **The contract check with type tests proved the new types** before anyone built on them (cl-albo1).
- **Coverage found 30 of dalbo's questions to git that no unit test asked;** one table asks them all now (cl-rv1).
- **One file taken out of a small repo showed two faults that were on `main` too:** a lost file ended the program in one place, and was said never to have been there in another (cl-vk7).

## Didn't go well

- **The question for devalbo was left for the build,** and it was a change of contract from the start. It held the landing (cl-albo1). **A step in the process: `planning.md`,** asked of cl-albo1: a plan that clears a rule says first which places need a contract changed. They did so in the next one.
- **The lint's own message told people to write a comment that another rule refuses** (cl-rv1, cl-vk7). **A step in the process: `packages/lint/README.md`,** asked of cl-albo1: a rule brought to none has its message read, and followed to the letter, in the same change.
- **"Can't happen" was written over a throw, and it could happen.** The reviewer had first agreed by reading (cl-rv1, cl-vk7). **A step in the process: `reviews.md` and `building.md`,** asked of cl-albo1: a "can't happen" that rests on another program is tried once.
- **The git that fails, failed only at the first question,** and six faults hid behind it (cl-rv1, cl-vk7). **A step in the process: `test-design.md`,** asked of cl-albo1: a stand-in fails at whichever question it's told to, and each is asked in turn. slice-066b's one made-up git should do that.
- **All seven gaps were in programs in `bin/` and `tests/tags/`, where nothing measures coverage** (cl-vk7). Below, 1. **A question for devalbo: ask 65, 2.**
- **`packages/dalbo/tests/tags/` was in no task's inputs,** so an edit there passed from the cache (cl-vk7). It's the third such miss, after slices 056 and 066a. **A question for devalbo: ask 63, 5.**
- **A list that rises is named by package and rule alone,** and finding each place took a second run (cl-rv1). **A tool, a new item, asked of cl-albo1:** `pnpm lists:today` names the file and line of each that rose.
- **The approved contract raised two counts that its check hadn't said** (cl-rv1). **A tool, a new item, asked of cl-albo1:** the contract check counts the smells and lint of the patched copy.
- **Unit tests and the candidate's check met on a computer short of memory,** and 24 tests failed (cl-rv1). **Accepted:** cl-rv1 gave way, and cl-ops1 now says when a landing's check begins and ends.

## Our own mistakes

| What was done                                                              | By             | Who caught it, and when    | What it cost       | What would have prevented it                                    |
| -------------------------------------------------------------------------- | -------------- | -------------------------- | ------------------ | --------------------------------------------------------------- |
| the question about the six throws left for the build                       | cl-albo1       | cl-albo1                   | the landing waited | said in the plan                                                |
| 16 test files changed to a form that another rule refuses, and put back    | cl-rv1         | the lint                   | not kept           | one file tried first                                            |
| a bad name tried that SQLite refuses by itself, so the test proved nothing | cl-rv1         | cl-rv1, by a planted fault | a run              | the fault planted on each store first, which is how it was seen |
| "can't happen" written, and agreed to by reading                           | cl-rv1, cl-vk7 | cl-vk7, by a trial         | a round            | tried once                                                      |
| a stand-in that failed at the first question alone                         | cl-rv1         | cl-vk7                     | a round            | one that fails where it's told to                               |
| dalbo's integration tests given an empty home folder, and eight failed     | cl-rv1         | cl-rv1                     | a run              | proposal 1 of slice-031h7's retro                               |
| the slice's checks begun beside their own run of StrykerJS                 | cl-rv1         | devalbo                    | not kept           | their own background run ended first                            |
| a fault planted against the wrong tests, which looked like a gap           | cl-vk7         | cl-vk7                     | nothing            | the feature read first                                          |

## What came back

Counted from the entries `sent back` of 1051, 1053 and 1060. All eight blocked.

| Reason | Sent back | Blocked | Could have been caught at                                                                                |
| ------ | --------- | ------- | -------------------------------------------------------------------------------------------------------- |
| check  | 5         | 5       | the hand-off: a fault for each answer of "git can't say"; and for one, `dalbo:integration`'s inputs read |
| code   | 2         | 2       | a trial with a real git that has lost a file's text                                                      |
| docs   | 1         | 1       | the rule's message followed as it's written                                                              |

- **Found by its maker:** none sent as an entry.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** the static checks once, over two tests cl-vk7 wrote.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

It's in `backlogs/for-devalbo/from-cl-rp1.md`, ask 65, with those of this landing's other retros.

1. **What a program in `bin/` decides is moved to `src/`, where coverage sees it,** and `bin/` only starts it. All seven gaps here were in programs that coverage doesn't measure, and none in `src/`.

## Onto the backlog

- **Asked of cl-albo1:** the two tools above, `pnpm lists:today` and the contract check.
- **The three types that nothing outside uses,** in [the closeout](closeout.md).
