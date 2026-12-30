# slice-049c: what dalbo's parts use of each other is counted, and only goes down

Branch `slice-049c-parts-counted`. Decided by devalbo.

Affects: `packages/limits/src/partRules/`; `packages/lint/src/counts/`, where the lists are; `subject-uses.approved.json`, new; `moon.yml`, `dev-checks.json`, `package.json`; `packages/vitest-preset/src/daily/checkList.contract.ts`, a row. Of dalbo's own source, one re-export, taken out

**State: the second draft, by cl-albo1, 2026-12-30 (UTC), with what cl-rv1 (1131) and cl-ops1 (1545) found, read and counted on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. For cl-vk7's and cl-rp1's reading, and then devalbo's approval.** slice-049c, `U9CijcH9`, a subslice of slice-049.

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
- [ ] **Nothing dalbo does or prints is changed.** One re-export of its source goes, and no other code.

## Design and contracts

Contract: [subjects.contract.ts](subjects.contract.ts), with its examples.

### The subslices

One slice, whole: a builder, somebody else for its tests, and a reviewer.

### The design

1. **The rule is strict: a part uses the ground and the words, and no other part.** The program uses them all. The ground may use the words, and the words nothing. What two parts both need goes to the ground, or the program hands it over.
2. **What it finds today: 108 files used that may not be, in 30 pairs,** by [between.py.txt](between.py.txt), [the whole of it](between.output.txt). They're used by 151 imports in 69 files. At `37bfcec6`, with slices 062e, 062f and some of 062h in, it's 95, by 135 imports.

   | Who              | Files it uses and may not | Most of it                  |
   | ---------------- | ------------------------- | --------------------------- |
   | the ground       | 53                        | the stores' care 26, runs 9 |
   | the words        | 25                        | the ground 9, the program 6 |
   | messages         | 9                         | slices 3                    |
   | the stores' care | 8                         | the workspace 3             |
   | slices           | 6                         | the workspace 3             |
   | the workspace    | 4                         | the stores' care 2          |
   | runs             | 3                         | the stores' care 2          |
   - **It's the files used that are counted, and not the imports** (cl-rv1/1131#4): each is one thing to move, or to hand over. A file that imports is often split for its length, and that raises nothing. **What it doesn't show:** one more file that uses what's used already. `--of`, in 7, shows it.

3. **Whose each file is, is data: `HOLDS`, in a file of its own.** A folder whole where all of it is one part's, and a file by itself in the folders that are mixed, as `commands/` is: some 140 paths. **A file that none holds is refused,** and the words say to name its part. `bin/` is the program's, in one row (cl-rv1/1131#3). It isn't in the contract, since a reviewer's yes is enough for it; what a part may use is, as devalbo's.
4. **An import is found as `part-rules` finds one,** by the lint's own rule that's there: tried by cl-rv1, it misses none in dalbo's source. **Its reading of a path isn't used,** as it takes a name for a URL, and loses all after the `#` of `#src/…` (cl-rv1/1131#2): that's put to its folder first, by the package's `imports`. Tests aren't looked at.
   - **Four ways to reach a file aren't seen,** `new URL("…", import.meta.url)`, `import.meta.resolve`, `declare module` and a path that's joined. dalbo's source has none of them for a source file but in `bin/`, and the README says so.
   - **A re-export of what may not be used is refused, and has no row,** since it hides who uses it (cl-rv1/1131#5). There's one, `gitCheckpoints` in `commits/checkpoint.ts:33`: it goes, and `adapters/node.ts` and three files of tests take it from where it is.
5. **The list is one more of those that only go down:** `subject-uses.approved.json`, a row a pair. It's one of `LISTS`, so `pnpm lists:today` lowers it, `lists-held` holds it to `main`'s, and a new row asks for devalbo's words. **Its first rows are the check's own counts at the commit that's handed off, and devalbo's yes to this plan covers each that's no more than its pair has in [between.output.txt](between.output.txt).** One that's more, or a pair that isn't there, is shown to them by itself before it joins (cl-ops1/1545#2).
6. **It's measured with the rest:** its counts are given as every checker's are, so `pnpm counts:keep` keeps them at each landing, and `pnpm counts:trend` shows how they go. **The first is this landing's.** The two in 2 are another program's, so they stay here and aren't put in that line (cl-ops1/1545#3).
7. **`pnpm subject-uses --of <part>` lists every import of that part's that goes against the rule,** by the part and the file it uses. That's the work to be done, and it's read before a part is taken out.
8. **A static check, in every run of `pnpm check`.**

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** a check, a list, a command. **Reworks:** the reading of imports in `partRules/found.ts`, for both checks to use. **Takes out:** nothing.
- **No dependency.**
- **Built on the open candidate, and not on `main`:** slices 066 and 066a have changed most of `packages/limits`' commands there, `partRules` among them.
- **Crosses:** slice-057i, whose codemods go over every package, these two among them; slices 062f to 062h, 057f and 049b, which move dalbo's files: each path in `HOLDS` that's gone, or new, is said by the check, and put right as they're joined. **Whichever joins after this one does that for its own files,** slice-057i for those it splits (cl-ops1/1545#1). From slice-062h: `adapters/node/migrating/` is the stores' care's, and `adapters/opening/` is mixed.
- **AGENTS.md, a line at the landing:** "**No part of dalbo uses another's code more than it does now** (slice-049c): `subject-uses` counts it by pair, and `pnpm subject-uses --of <part>` lists it. A new file has its part named in `HOLDS`."
- **The guide's pages, and their words:** `docs/guide/packages.md`: "dalbo's parts are to be packages, and each may use only the ground and the words: `subject-uses` counts what still goes against that." `packages/limits/README.md` has the check, and how to read `HOLDS`.

## Implementation steps

1. `HOLDS`, with every file of dalbo's source in it, and the count.
2. The list, its row among `LISTS`, and the check in `pnpm check`.
3. The command, the README and the guide's words.

## Validation

- **One import planted for each pair that's refused, and one for each that isn't:** a type's, one with no names, `import()`, by `./` and by `#src/`. A re-export of each kind, refused where the pair is.
- **One file used by two, and by two lines of one:** once. **A file that imports, split in two:** the same count. One used by two parts: once for each.
- **A count over its row, and one under:** each fails, and says what to do; over, it names each import of the pair by file and line.
- **A new file that nobody holds, and a path that holds none:** each refused, by name.
- **A file held by a path inside a held folder:** the longer path's.
- **The count is [between.output.txt](between.output.txt)'s at its commit,** or each difference is explained. **The numbers are the check's,** where they differ.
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
- **2026-12-30 (UTC), the second draft:** the files used are counted, and not the imports; `bin/` is the program's; a re-export across is refused; and what devalbo's yes covers is said. An import with no `from` had been missed, so 150 was 151. By cl-rv1 (1131), who ran the lint's rule over it all, and cl-ops1 (1545). The first is `reviews/plan.first.md`.
- **Next:** cl-vk7's and cl-rp1's reading, then devalbo's approval.
