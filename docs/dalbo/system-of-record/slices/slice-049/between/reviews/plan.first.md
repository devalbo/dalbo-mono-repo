# slice-049c: what dalbo's parts use of each other is counted, and only goes down

Branch `slice-049c-parts-counted`. Decided by devalbo.

Affects: `packages/limits/src/partRules/`; `packages/lint/src/counts/`, where the lists are; `subject-uses.approved.json`, new; `moon.yml`, `dev-checks.json`, `package.json`; `packages/vitest-preset/src/daily/checkList.contract.ts`, a row. Nothing of dalbo's own source

**State: the first draft, by cl-albo1, 2026-12-30 (UTC), read and counted on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. For its readers, and for devalbo's approval after.** slice-049c, `U9CijcH9`, a subslice of slice-049.

## Why this slice

Each part of dalbo is to be a package. None can be while they use each other, and nothing stops it today: `part-rules` says which packages a part may use, and not which parts. It moves no code, so it can come before everything else of slice-049, and what's built meanwhile ties no new knot.

## Interview

- devalbo, 2026-12-30T04:44:31.237Z, told that a check on which parts may use which could be built first: "yes, build it and let's get it measuring smells".
- devalbo, 2026-12-29T22:52:53.935Z, of the parts: "subject makes sense... and i feel it maps pretty closely to commands and subcommands".

## Goal

Anybody can see how tangled dalbo's parts are, as a number that only goes down, and what to undo next.

## Done when

- [ ] **Each file of dalbo's source is one part's, and a new one that's nobody's is refused.**
- [ ] **Each use of a part that isn't allowed is counted, by pair,** and a count can only go down.
- [ ] **Whoever raises one is told which import did it,** by file and line.
- [ ] **How it goes over time can be seen,** at each landing, beside the other counts.
- [ ] **No code of dalbo's is changed,** and nothing it prints.

## Design and contracts

Contract: [subjects.contract.ts](subjects.contract.ts), with its examples.

### The subslices

One slice, whole: a builder, somebody else for its tests, and a reviewer.

### The design

1. **The rule is strict: a part uses the ground and the words, and no other part.** The program uses them all. The ground may use the words, and the words nothing. What two parts both need goes to the ground, or the program hands it over.
2. **What it finds today, 150 imports in 69 files, in 30 pairs,** by [between.py.txt](between.py.txt), [the whole of it](between.output.txt). At `37bfcec6`, with slices 062e, 062f and some of 062h in, it's 134 in 27.

   | Who              | Uses what it may not | Most of it                    |
   | ---------------- | -------------------- | ----------------------------- |
   | the ground       | 81                   | the stores' care 42, runs 16  |
   | the words        | 33                   | the ground 13, the program 10 |
   | messages         | 12                   | slices 4                      |
   | the stores' care | 10                   | the workspace 5               |
   | slices           | 7                    | the workspace 3               |
   | the workspace    | 4                    | the stores' care 2            |
   | runs             | 3                    | the stores' care 2            |

3. **Whose each file is, is data: `HOLDS`, in a file of its own.** A folder whole where all of it is one part's, and a file by itself in the folders that are mixed, as `commands/` is: some 140 paths. **A file that none holds is refused,** and the words say to name its part. It isn't in the contract, since a reviewer's yes is enough for it; what a part may use is, as devalbo's.
4. **An import is found as `part-rules` finds one,** by the lint's own rule that's there, with each path settled to the file it means. Two files count once, a type's import too. Tests aren't counted.
5. **The list is one more of those that only go down:** `subject-uses.approved.json`, a row a pair. It's one of `LISTS`, so `pnpm lists:today` lowers it, `lists-held` holds it to `main`'s, and a new row asks for devalbo's words. Its first rows are the counts on the day it lands, approved with this plan.
6. **It's measured with the rest:** its counts are given as every checker's are, so `pnpm counts:keep` keeps them at each landing, and `pnpm counts:trend` shows how they go.
7. **`pnpm subject-uses --of <part>` lists every import of that part's that goes against the rule,** by the part it uses. That's the work to be done, and it's read before a part is taken out.
8. **A static check, in every run of `pnpm check`.**

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** a check, a list, a command. **Reworks:** the reading of imports in `partRules/found.ts`, for both checks to use. **Takes out:** nothing.
- **No dependency.**
- **Built on the open candidate, and not on `main`:** slices 066 and 066a have changed most of `packages/limits`' commands there, `partRules` among them.
- **Crosses:** slice-057i, whose codemods go over every package, these two among them; slices 062f to 062h, 057f and 049b, which move dalbo's files: each path in `HOLDS` that's gone, or new, is said by the check, and put right as they're joined.
- **AGENTS.md, a line at the landing:** "**No part of dalbo uses another's code more than it does now** (slice-049c): `subject-uses` counts it by pair, and `pnpm subject-uses --of <part>` lists it. A new file has its part named in `HOLDS`."
- **The guide's pages, and their words:** `docs/guide/packages.md`: "dalbo's parts are to be packages, and each may use only the ground and the words: `subject-uses` counts what still goes against that." `packages/limits/README.md` has the check, and how to read `HOLDS`.

## Implementation steps

1. `HOLDS`, with every file of dalbo's source in it, and the count.
2. The list, its row among `LISTS`, and the check in `pnpm check`.
3. The command, the README and the guide's words.

## Validation

- **One import planted for each pair that's refused, and one for each that isn't:** a type's, a re-export, `import()`, by `./` and by `#src/`.
- **Two names from one file, and two lines that import it:** once.
- **A count over its row, and one under:** each fails, and says what to do; over, it names each import by file and line.
- **A new file that nobody holds, and a path that holds none:** each refused, by name.
- **A file held by a path inside a held folder:** the longer path's.
- **The count is [between.output.txt](between.output.txt)'s at its commit,** or each difference is explained: the two find imports in different ways.
- **`pnpm lists:today` lowers a row,** and `lists-held` refuses one that's raised.
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, and all of `limits`' and `lint`'s tests.

## Timings

No limit is set.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** counted, drafted with its contract, and added, by cl-albo1, at devalbo's word.
- **Next:** its readers, and devalbo's approval.
