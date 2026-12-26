# slice-047c's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-26 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's, cl-vk7's and mine), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `597d1daac263b98cb97feb9b2a1b88e1b06eff74`.

## Went well

- **The check it adds was of use before it had landed:** within a day it found four clashes of names, one with slice-023f as that was merged, two in slice-031h2 and one in slice-047f (cl-vk7, cl-rv1, cl-ops1).
- **Its tests were written from the contract alone,** and tried on a throwaway build, 43 cases and 16 planted faults. That found two things wrong with the contract while the real build was still being written (cl-rv1).
- **It landed at its first candidate** (cl-ops1).

## Didn't go well

- **The guide had no word of it when it landed,** though the plan's "Affects" names both pages (cl-rp1). Its designer, its reviewer and I each passed it by; the words went in 50 minutes after. **No feature: the rule is there and wasn't followed.** `building.md` has the docs held against the build at its sign-off.
- **Three findings blocked the build, and our tools could have shown one** (cl-vk7):
  - **A new file's coverage was short.** It was seen, and put down to tests not there yet. **No feature: a habit,** each uncovered line named at such a hand-off, with what would reach it.
  - **The root's `typecheck` and `lint` passed from the cache when a package they read had changed.** **Not planned:** a new item, below.
  - **Plain strings by another name, in three files.** **Planned:** item 304.
- **A whole check was spent on a lint fault,** the lint not having been run after the last mend (cl-vk7). **Planned:** slice-047b, whose static checks come first.
- **It waited 20 minutes, passed and not landed,** for messages to be read (cl-ops1). **Planned, in part:** slice-042, as at slice-044.
- **`tests-kept` was left out for two reasons that were wrong,** and devalbo asked why (cl-albo1). It's slice-047f now.

## Our own mistakes

| What was done                                                                       | By       | Who caught it, and when              | What it cost                           | What would have prevented it                                |
| ----------------------------------------------------------------------------------- | -------- | ------------------------------------ | -------------------------------------- | ----------------------------------------------------------- |
| Left bfg's `tests-kept` out, for two wrong reasons                                  | cl-albo1 | devalbo, shown the plan              | a subslice of its own, designed after  | each check of bfg's left out put to devalbo by name         |
| Named two guide pages in the plan, and wrote neither's words                        | cl-albo1 | cl-rp1, at the closeout              | two pages wrong for 50 minutes         | the words written with the plan                             |
| Reviewed the build, and didn't ask whether the guide had its words                  | cl-rv1   | the same                             | the same                               | "Affects" read line by line before a yes                    |
| Read the landing's commands, and looked at neither the guide nor the unticked boxes | cl-rp1   | cl-rp1, at the closeout              | the same                               | the same                                                    |
| Designed slice-047a without seeing that this slice reads a line it takes away       | cl-albo1 | cl-albo1, while designing slice-047b | one thing more in slice-047a           | the branches being built searched too: `planning.md` has it |
| Handed off with a file's coverage short, saying only that its tests were to come    | cl-vk7   | cl-rv1                               | part of one round                      | each uncovered line named                                   |
| Wrote a task's inputs from what they thought it read                                | cl-vk7   | cl-rv1, by `tsc --listFiles`         | part of the same round                 | the new item, below                                         |
| Wrote `Parameters<typeof fn>[0]` for a plain string, in three files                 | cl-vk7   | cl-rv1, reading                      | part of the same round                 | item 304                                                    |
| Ran a whole check without the lint again after the last mend                        | cl-vk7   | the check                            | one whole check                        | slice-047b                                                  |
| Started checks beside the candidate, having listed its marker in the same command   | cl-rv1   | cl-rv1, reading what it printed      | nothing seen: the candidate passed     | a new item, below                                           |
| Left a case out: a name in a template that begins with text                         | cl-rv1   | cl-rv1, by a fault planted           | one more case                          | each way a name can fail planted on the throwaway build     |
| Read slice-023h as ready for a builder, its list of checkers three short            | cl-ops1  | cl-ops1, at the land                 | its design begun again two hours later | a plan's list held to `main`'s the day it's read            |

## What came back

Counted from the entries that name the slice, a finding by two of us once. cl-rv1's two on the contract are entered as "found myself", and are counted as sent back, since cl-albo1 wrote it.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                           |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------------------------- |
| contract | 4         | 0                  | 2       | the design, for two; writing its tests, where two were              |
| plan     | 3         | 0                  | 1       | the design, where they were                                         |
| code     | 2         | 1                  | 3       | the build: one by reading what's uncovered, one by running the lint |
| design   | 1         | 0                  | 1       | the design, where it was                                            |
| check    | 1         | 0                  | 1       | the build, by asking the tool what it reads                         |
| docs     | 1         | 0                  | 0       | the build                                                           |

- **Not in the table:** the brand with slice-023f's name, found by the check itself on the merge, and entered with no reason; and the guide's words, found after the land.
- **Two of the five sent back at `107116ee` were closed in part,** and finished at the next head.
- **Checks run again with nothing changed:** none.
- **Files changed that the plan didn't name:** the root's `tsconfig.json`, and `packages/facts/src/basics/textMost.ts`, both in the plan's "What went differently". The rest not compared one by one.

## Proposals, for devalbo

None. What went wrong is planned, or is an item below, or was a rule we have and didn't keep.

## Onto the backlog

- **A new item: a task's inputs held to the files its tool says it reads.** `tsc --listFiles` beside the inputs of each `typecheck`, and the same for `lint` where oxlint can say. `taskInputs.test.ts` holds a task to the packages it depends on, and the root is no package. (cl-vk7's idea.)
- **A new item: a check waits while a candidate's marker is there,** by itself, and says so. slice-031h2's record will know which command each suite is of. (cl-rv1's idea.)
- **Item 304** has three more of its kind.
