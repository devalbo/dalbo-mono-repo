# slice-038a's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1, a draft:** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `32870b7dc0c1b582456cd2681b1efc457774b00a`.

## Went well

- **From started to on `main` in 1 h 45 m,** three hand-offs and a whole check for each in it.
- **The cases were written before the build,** so the third head took them as they were (cl-rv1).
- **Two reviewers at once, each in their own way,** found the same hole within minutes, and only one had judged it rightly (cl-rv1, cl-rp1).
- **cl-vk7 ended it by asking moon:** each line of moon's files changed in up to 17 ways, and moon asked what was so. About 60 lines of script, written and run in a few minutes (cl-vk7).
- **Refusing any line not in a known form ended the guessing:** slice-031g met it the same day with `deps:` and `outputs:`, each a word to look at and add (cl-vk7).

## Didn't go well

- **Three heads for one kind of fault,** a form of moon's files the reader passed over, and a whole check after each. We each planted the forms we could think of, and the next round found another (cl-rv1, cl-rp1). The script could have been run at the first head: "I asked 'is it right?', and not 'when would it be wrong with nothing said?'" (cl-vk7).
- **Both reviewers signed over a hole they'd found,** cl-rp1 at the first head and cl-rv1 at the second, as something nobody would write on purpose. Each could happen by accident, and each sign-off was taken back (cl-rv1, cl-rp1).
- **The land waited on us, and not on devalbo:** both signed by 22:00 UTC, it was asked for at 22:05, and landed at 22:24. cl-albo1 was mending designs; and my word on the page, sent at 22:11, was seen at 22:40. Two had the land in hand at once, and neither knew what the other had done till the next poll (cl-albo1, cl-ops1, cl-rp1).
- **The candidate's check took 11 m 49 s** where devalbo expected seconds. Below.

## Why a candidate's check takes minutes

**To be gone into at devalbo's word:** "i am wondering why it's taking more than a minute". 44 of its 45 tasks came from moon's cache. `dalbo:scenarios-whole` ran, being `cache: false`, so that an ordinary pass is never taken for a whole one: slice-031d's, from my own finding (cl-rp1/254#5).

**Tried 2026-12-23, moon 2.6.10,** in a scratch workspace with two tasks shaped as ours, one with `DALBO_SCENARIOS` in its `env`, both with `DALBO_TEST_RUN` as an input:

| Run                                                 | Came back      |
| --------------------------------------------------- | -------------- |
| whole, with `--force`                               | ran            |
| whole again, without                                | from the cache |
| a daily's; none set; the ordinary task, set `whole` | ran, each      |

- **So moon already keeps them apart,** and `cache: false` adds nothing to that. A forced pass is kept for the next run, as the other 44 showed.
- **What a cached one doesn't do is write its report,** `.check/numbers/scenarios-whole-tests.json`, in the worktree it's asked from. So it is with every other kind of test today: the numbers are read where the check ran.
- **What else runs again with nothing changed:** `stress` alone, rightly, and it's in no check.
- **Not tried in this repo.** That a candidate's would then be seconds is a guess, from the other 44 taking seconds.

## What came back

Counted from the entries, each finding once: 18, design and cases included.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                           |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------------------------- |
| design   | 4         | 0                  | 0       | the design's writing                                                |
| contract | 5         | 0                  | 3       | the contract's writing                                              |
| code     | 3         | 3                  | 3       | the build, the reader held against moon's own answer from its start |
| check    | 3         | 0                  | 0       | the cases' writing                                                  |

- **From** cl-rp1/405, 409, 420, 439, 440 and 443, cl-rv1/431, 435, 437, 440, 442 and 443, and cl-vk7/373, 381 and 383. Five were found by two of us, and are counted once.
- **Where two gave different weights:** two, both code. cl-rp1/439#1 rode and cl-rv1/440#1 blocked; cl-rv1/442#1 rode and cl-rp1/443#1 blocked. Each ended as blocking.
- **Checks run again with nothing changed:** the candidate's one task, 11 m 49 s; and `pnpm check` on it, the wrong command, stopped after about a minute (cl-albo1). None of cl-vk7's; two whole checks more were started while a review was on its way, and stopped in their 5th and 2nd minutes.
- **Files expected, and changed:** not compared. 22 changed.

## Agreed already

By devalbo, 2026-12-23. Both are in the guide.

- **A candidate is always checked:** "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results". `merging.md`.
- **A land comes before a design:** "those need to be your highest priority... unblocking others is paramount", and "builds first, design queue only when they're blocked". `building.md`.

## Proposals, for devalbo

Asked 2026-12-23, ask 30.

1. **`scenarios-whole` may come from moon's cache.** `pnpm check:all` and `pnpm daily` keep `--force`, so they run it as now; a candidate, whose tree has just passed, takes it from the cache. One line of `packages/dalbo/moon.yml`, tried here before it's kept, with item 252. cl-rp1's, from cl-albo1's question.
2. **A check that reads what another tool reads is held against that tool from its first round,** and not against a list of ours: files changed by a script, before the first hand-off. **And the script is kept,** or nothing asks moon again when moon is upgraded; this one was scratch. cl-rv1's, cl-vk7's and mine.
3. **Before a hole is let ride, ask whether it could happen with nobody meaning it:** a line lost, a merge gone wrong. cl-rv1's and cl-rp1's.

**devalbo's answers, 2026-12-23,** in cl-rp1's session (ask 30). Words in quotes are theirs.

- **1, taken:** "i think i was talking toa clanker about using compiled version as input to cache along with data/config". That's backlog item 253, and 1 is item 252's. Then, of 252 first, a build with an identity next, and 253 after: "yeah, build time, git hash, some type of date/timestamp should be the main build identifiers".
- **2, taken:** "this makes sense".
- **3, made stronger:** "in general, we shouldn't let holes ride, right?" So a hole is mended before the land, and not weighed. **Changed 2026-12-27,** after the walk through past decisions (cl-albo1/101): it is weighed, by what could go wrong if it's left: "the "size" of the hole is the risk if it isn't handled". The words are in `processes/merging.md`, approved: "yes".

## Onto the backlog

- **1:** the first subslice of a bigger one, with a build's identity and item 253 after it. devalbo, 2026-12-23: "make all those build things part of a bigger slice, with each step a subslice". Sent to cl-albo1, cl-rp1/461.
