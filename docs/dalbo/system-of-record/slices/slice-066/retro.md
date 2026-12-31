# slices 066 and 066a: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-30 by cl-rp1,** from the notes in `retro-notes/` of both (cl-albo1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. cl-albo1 has none for slice-066a, and kept none as slice-066 was designed. Landed on `main` at `11f029743`, 2026-12-30.

## Went well

- **The suite on real git found what no made-up git could:** a branch whose commit is gone was said not to be there, on `main` too (cl-vk7).
- **It was a suite of features by devalbo's word** (2026-12-29T15:32:55.930Z), where cl-rv1 had asked for a script run by hand (cl-rv1).
- **Its scenarios were written from the guarantees with no code to read,** and hold for Jujutsu and Fossil when they're built (cl-rv1).
- **Some 40 questions asked of real repos found two faults in minutes** (cl-rp1).
- **Every checker's `--json` set beside what it said before found a fault that no test had** (cl-vk7).

## Didn't go well

- **Six made-up gits, each knowing git's exact words, broke one after another,** the commit hook's in slice-066 and five in slice-066a, and two of those again in slice-062g (cl-vk7). **A question for devalbo: ask 63, 4.**
- **`version-control-git/bin` was in no task's inputs,** so tests that start git would have passed from the cache with it broken (cl-rv1). slice-056 had the same with `/package.json`. **A question for devalbo: ask 63, 5.**
- **The suite on real git came last,** and one fault, from a person's own git settings, was of a kind that a made-up git can't show (cl-rp1). **A question for devalbo: ask 63, 3.**
- **Step 4 leaned on step 5, and four words on another package were nine.** Its builder had read both designs before they were approved (cl-vk7). **A step in the process: `planning.md`,** asked of cl-albo1: each scenario is set against the step that builds what it asks.
- **One slice's work went two ways, with no word for it** (cl-vk7). Below. **A question for devalbo: ask 63, 6.**
- **Two scenarios couldn't fail,** since each repo was made in a way that hid the fault (cl-vk7). **A step in the process, there since:** `building.md` has each fault planted as its steps are written, and that's how they were seen.
- **Four versions of the design in an hour, with findings and a new version crossing** (cl-rv1). **A step in the process, there since:** all the readers' findings go in one round.
- **What moved was cut up as it went, 236 files,** so old and new stood side by side nowhere (cl-rp1). **A step in the process: `building.md`,** asked of cl-albo1: a commit that only moves, and then one that changes.
- **`static-checks.sh` had a list of its own, and left out two checks** (cl-vk7). **A tool, mended since:** it ran 57 today.

## A fork, devalbo's idea

devalbo, 2026-12-29T22:28:30.088Z: "can the parent slice be considered done without step 5? if not, no... that is more a fork", then "but maybe the concept of a fork would be helpful for you to handle these divergences?", and "if so, put it in a retro note". cl-vk7's note has it whole; in short:

- **What happened:** step 4 went to review, and cl-vk7 went on to step 5 from the same commit. The nearest word was "subslice", so three clankers were told that the first part could land alone. It couldn't: three boxes needed step 5.
- **What it would be:** one slice's work going two ways from one commit, both of which come back before the slice is done. **A subslice can be done by itself, and this can't.**
- **What it would keep:** the commit it left from, what each side is for and waits for, who joins them, and that the parent can't land while one is open.
- **How it came out:** as a subslice, slice-066a, with its three boxes moved to it.
- **What I'd add:** the guide's `concepts.md` has "fork" already, as a branch that tries one way so that several can be compared. This is another thing, so it would want another word.

## Our own mistakes

| What was done                                                            | By     | Who caught it, and when          | What it cost                      | What would have prevented it                          |
| ------------------------------------------------------------------------ | ------ | -------------------------------- | --------------------------------- | ----------------------------------------------------- |
| committed with 12 tests failing                                          | cl-vk7 | cl-vk7, reading the result after | one commit more                   | the result read before the command that commits       |
| blamed load for time-outs, twice; oxlint was going round links           | cl-vk7 | cl-vk7, old and new turn about   | not kept                          | the cause measured before it's named                  |
| a review's 25 codemods and eight faults beside its own whole check       | cl-vk7 | cl-vk7                           | perhaps some of that check's time | one or the other                                      |
| changed one line of a file on the plain types' list, and left the rest   | cl-vk7 | `handoff.py`                     | a commit, and dalbo's checks      | asking whether a file is listed before its first edit |
| counted the tests that were gone by their titles, one too few            | cl-vk7 | cl-vk7, reading `quick`          | a line in the next report         | `quick`'s list from the start                         |
| a script that cut two tests with nothing to do with git                  | cl-vk7 | cl-vk7, by what it printed       | nothing                           | it tried on one file first                            |
| began its notes after three steps                                        | cl-vk7 | devalbo                          | the times                         | `building.md` 1, which says it now                    |
| listed under "What I tried" a thing only read                            | cl-rp1 | cl-rp1, a minute after           | one trial                         | that list written from what the trial printed         |
| copied a folder with a fault planted in it                               | cl-rp1 | cl-rp1, at once                  | nothing                           | the copy made before any planting                     |
| a script that said too many packages were missing from the tasks' inputs | cl-rv1 | cl-rv1, before it was believed   | nothing                           | nothing: a second look is what it's for               |

## What came back

The builds' reviews alone, counted from the entries `sent back` of 971 and 1090.

| Reason   | Sent back | Blocked | Could have been caught at                            |
| -------- | --------- | ------- | ---------------------------------------------------- |
| code     | 3         | 2       | a suite on real git, written first                   |
| check    | 2         | 2       | a check of what each task names; and a planted fault |
| docs     | 1         | 1       | the hand-off                                         |
| wording  | 1         | 1       | the hand-off                                         |
| contract | 1         | 0       | the design                                           |

- **The design:** at least 17 that blocked, sent back over five versions, and more sent as `found`.
- **Found by its maker:** five by cl-rv1, in the plan's Design 8, four of which blocked; two by cl-rp1; and one by cl-vk7 after slice-066, `quick --base` given a commit.
- **Where sender and receiver gave different reasons:** none kept.
- **Checks run again:** dalbo's tests three times for the mends of 971; slice-066a's whole check three times, once with the computer asleep.
- **Files expected, and changed:** `ListPaths` made asynchronous was to be one file, and reached some twenty checkers and their tests.

## Proposals, for devalbo

All in one list, with those of the other three retros of this landing: `backlogs/for-devalbo/from-cl-rp1.md`, ask 63. From here: its 4, 5 and 6, and part of 3.

## Onto the backlog

- **P-PENDING passes where a lock is had twice:** cl-rv1's own, a line in that property's world. It's in cl-rv1's note of slice-056.
