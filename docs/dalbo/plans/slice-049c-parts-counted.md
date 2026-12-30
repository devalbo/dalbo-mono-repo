# slice-049c: what dalbo's parts use of each other is counted, and only goes down

Branch `slice-049c-parts-counted`. Decided by devalbo.

Affects: `packages/limits/src/partRules/`; `packages/lint/src/counts/`, where the lists are; `subject-uses.approved.json`, new; `moon.yml`, `dev-checks.json`, `package.json`; `packages/vitest-preset/src/daily/checkList.contract.ts`, a row. Of dalbo's own, where 21 files take two types from, 13 of them for tests

**State: approved by devalbo with its contract, 2026-12-30T04:57:14.013Z, "yes": the rule, `PROGRAMS`, and the first rows, each no more than [between.output.txt](between.output.txt) has. The third draft, by cl-albo1. Read by all four:** cl-vk7 (985) and cl-ops1 (1545) agree with what each asked in it, and cl-rv1 (1131) and cl-rp1 (1028) with the rule, and all that each sent back is in it. Read on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, and counted on slice-062g's branch at `f67fd136bdbf5270940031afa06056bcbb3e129a`, the open candidate's nearest. slice-049c, `U9CijcH9`, a subslice of slice-049.

## Why this slice

Each part of dalbo is to be a package. None can be while they use each other, and nothing stops it today: `part-rules` says which packages a part may use, and not which parts. It moves no code, so it can come before everything else of slice-049, and what's built meanwhile ties no new knot.

## Interview

- devalbo, 2026-12-30T04:44:31.237Z, told that a check on which parts may use which could be built first: "yes, build it and let's get it measuring smells".
- devalbo, 2026-12-29T22:52:53.935Z, of the parts: "subject makes sense... and i feel it maps pretty closely to commands and subcommands".

## Goal

Anybody can see how tangled dalbo's parts are, as a number that only goes down, and what to undo next.

## Done when

- [x] **Each file of dalbo's source is one part's, and a new one that's nobody's is refused.** _Shown by:_ `pnpm subject-uses`, all 433; `refused.test.ts`, "is refused by name where nobody holds it"; and one planted in dalbo's own source.
- [x] **Each use of a part that isn't allowed is counted, by pair,** and a count can only go down. _Shown by:_ `pairs.test.ts`, every pair of parts and every way to write an import; `raisedIn.test.ts`, a row of this list raised.
- [x] **Whoever raises one is told which import did it,** by file and line. _Shown by:_ `run.test.ts`, "fails over it, naming each import by file and line".
- [x] **How it goes over time can be seen,** at each landing, beside the other counts. _Shown by:_ it's one of `CHECKERS`, whose results `counts:keep` keeps; `checkers.test.ts` runs it so.
- [x] **Nothing that runs of dalbo's is changed,** and nothing it prints: only where 21 files take two types from (devalbo, 2026-12-30T13:24:40.448Z: "yes", and of the first eight, 2026-12-30T05:00:09.804Z: "yes"). _Shown by:_ `bab24e447`, whose every line is an `import type` or an `export type`.

## Design and contracts

Contract: [subjects.contract.ts](subjects.contract.ts), with its examples.

### The subslices

One slice, whole: a builder, somebody else for its tests, and a reviewer.

### The design

1. **The rule is strict: a part uses the ground and the words, and no other part.** The program uses them all. The ground may use the words, and the words nothing. What two parts both need goes to the ground, or the program hands it over.
2. **What it finds today: 78 files used that may not be, in 23 pairs,** by [between.py.txt](between.py.txt), [the whole of it](between.output.txt), on slice-062g's branch. They're used by 107 imports in 50 files. On `main` it's 86, by 117.

   | Who              | Files it uses and may not | Most of it                            |
   | ---------------- | ------------------------- | ------------------------------------- |
   | the ground       | 37                        | the stores' care 19, the workspace 6  |
   | the words        | 25                        | the ground 9, the program 6           |
   | messages         | 6                         | slices and the stores' care, 2 each   |
   | the stores' care | 5                         | the workspace and the program, 2 each |
   | slices           | 3                         | one each of three                     |
   | runs             | 1                         | the stores' care                      |
   | the workspace    | 1                         | messages                              |
   - **13 files were in the wrong part till cl-rp1 looked** (1028), and it was 108 on `main` with them so. What two parts need is the ground's: how runs are timed and kept, and how the config is read. `adapters/folderPorts.ts` is the stores' care's, and two files that only put a table or a time in words are the words'.
   - **It's the files used that are counted, and not the imports** (cl-rv1/1131#4): each is one thing to move, or to hand over. A file that imports is often split for its length, and that raises nothing. **What it doesn't show:** one more file that uses what's used already. `--of`, in 7, shows it.

3. **Whose each file is, is data: `HOLDS`, in a file of its own.** A folder whole where all of it is one part's, and a file by itself in the folders that are mixed, as `commands/` is: some 160 paths, and a few change with each slice that moves files (cl-vk7/984). **A file that none holds is refused,** and the words say to name its part. **What's the program's is in the contract, `PROGRAMS`, and is devalbo's to approve:** the program may use everything, so whatever is named its own is never counted. On `main` 11 more files could be, and 108 would be 95 with no code changed (cl-vk7/985). It's 17 paths, and `bin/`. The rest isn't in the contract, since a reviewer's yes is enough for it; what a part may use is, as devalbo's.
4. **An import is found as `part-rules` finds one,** by the lint's own rule that's there: tried by cl-rv1, it misses none in dalbo's source. **Its reading of a path isn't used,** as it takes a name for a URL, and loses all after the `#` of `#src/…` (cl-rv1/1131#2): that's put to its folder first, by the package's `imports`. Tests aren't looked at.
   - **Four ways to reach a file aren't seen,** `new URL("…", import.meta.url)`, `import.meta.resolve`, `declare module` and a path that's joined. dalbo's source has none of them for a source file but in `bin/`, and the README says so.
   - **A re-export of what may not be used is refused, and has no row,** since it hides who uses it (cl-rv1/1131#5). On slice-062g's branch there's one, `Facts` and `JsonChoice`, the stores' care's, passed on by `adapters/ports.ts:123`: it goes, and the 20 files that take them from there take them from `adapters/folderPorts.ts`: seven of `src/`, 12 of the tests, and `shared-test/index.ts` ([facts-everywhere.py.txt](facts-everywhere.py.txt) names them). The count is 78 either way.
5. **The list is one more of those that only go down:** `subject-uses.approved.json`, a row a pair. It's one of `LISTS`, so `pnpm lists:today` lowers it, `lists-held` holds it to `main`'s, and a new row asks for devalbo's words. **Its first rows are the check's own counts at the commit that's handed off, and devalbo's yes to this plan covers each that's no more than its pair has in [between.output.txt](between.output.txt).** One that's more, or a pair that isn't there, is shown to them by itself before it joins (cl-ops1/1545#2). **A file that's used, split where its users need both halves, is one more,** and is asked for as any rise is, with which file was split.
6. **It's measured with the rest:** its counts are given as every checker's are, so `pnpm counts:keep` keeps them at each landing, and `pnpm counts:trend` shows how they go. **The first is this landing's.** The two in 2 are another program's, so they stay here and aren't put in that line (cl-ops1/1545#3).
7. **`pnpm subject-uses --of <part>` lists every import of that part's that goes against the rule,** by the part and the file it uses. That's the work to be done, and it's read before a part is taken out.
8. **A static check, in every run of `pnpm check`.**

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** a check, a list, a command. **Reworks:** the reading of imports in `partRules/found.ts`, for both checks to use. **Takes out:** nothing.
- **No dependency.**
- **Built on the open candidate, and not on `main`:** slices 066 and 066a have changed most of `packages/limits`' commands there, `partRules` among them.
- **Crosses:** slice-057i, whose codemods go over every package, these two among them; slices 062f to 062h, 057f and 049b, which move dalbo's files: each path in `HOLDS` that's gone, or new, is said by the check, and put right as they're joined. **Whichever joins after this one does that for its own files,** slice-057i for those it splits (cl-ops1/1545#1). From slice-062h: `adapters/node/migrating/` is the stores' care's, and so is `adapters/opening/`, but for `killedBy.ts`, the ground's.
- **The first to undo, after it: `cli/sliceCli.ts`,** which has what every command shares and the slice commands too, and 16 of the words' uses (cl-rp1/1028#6). slice-049's work, and not this one's.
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
- **A file named the program's in `HOLDS`:** refused.
- **The count is [between.output.txt](between.output.txt)'s at its commit,** or each difference is explained. **The numbers are the check's,** where they differ.
- **`pnpm lists:today` lowers a row,** and `lists-held` refuses one that's raised.
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, and all of `limits`' and `lint`'s tests.

## Timings

No limit is set.

## Verification record

| Step | Commit                 | Verified by    | Came back                                                                                                    |
| ---- | ---------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| 1    | `bab24e44`, `dbe98f79` | cl-vk7's tests | nothing                                                                                                      |
| 2, 3 | `dbe98f79`, `abac8ca2` | the same       | its tests were short of full coverage, and the checkers' made-up repo had nothing for it to find: `8038d4ec` |

## What went differently from the plan, and why

- **A file that's nobody's, or that gives on what it may not use, ends it 2, with no counts:** `lists:today` would lower a row by what it couldn't see, and putting it back would need an approval. Agreed by cl-albo1 (2583), and in the contract's words.
- **The contract is in `partRules/subjects/`, with the check:** `partRules/` has 11 of its 12 entries.
- **A name imported and then exported is given on too,** as a re-export is. The lint's shared rule says it, so `part-rules` has it as well.
- **`facts/noteFile.ts` is in no draft of the plan:** it came with slice-062g's mend, and two parts use it, so it's the ground's.
- **`HOLDS` names `adapters/git`'s two files, and not the folder:** `starts-git` takes a path that ends in `git` for git's name.
- **109 imports, and 107 in the plan,** of the same 78 files: the two more came with slice-062g's mend.
- **Four types of slice-062e's `storeNamed/rule.ts` are exported:** without them the package's types couldn't be written out, so `pnpm quick` couldn't tell whether its contract had changed.
- **`HOLDS` has slice-062h's new files, all the stores',** and not the two paths it took away. The ground uses 16 files of the stores and not 19, so that row is lower; no other pair moved.

## Closeout

At `e4e5690bc82ddaffd4354bbff3697a55012cc0be`, the last commit that changes code; what's after it is this plan alone.

- **The count:** 78 files used by a part that may not, in 23 pairs, each as [between.output.txt](https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/dalbo/system-of-record/slices/slice-049/between/between.output.txt) has it. It takes under a second.
- **Passed, every test of the two packages it's in:** `limits` 858 and `lint` 1,441, each with its coverage, and `lint`'s `integration` 117.
- **Passed at `abac8ca2`, whose code outside those two is the same:** `vitest-preset` 1,083 and `dalbo` 3,241, each with its coverage; `dalbo`'s `property` 104 and `integration` 367.
- **Not run: the scenarios, but for `pnpm quick`'s.** No command is changed: what's changed of dalbo is where 21 files take a type from.
- **29 planted, one at a time, from `abac8ca2`:** 28 caught. The other is no fault: files left out by the lint's own config are read all the same, since each is named to it. That was tried with a real use in the folder left out.
- **By hand, in a throwaway copy:** `pnpm lists:today` lowered a row whose use was gone, and left the list as it was where a file had moved; `lists-held` refused a raised row.
- **`pnpm quick`:** passed at `8038d4ec`, 9,078 unit tests and 36 scenarios; the 14 tests it says are gone went with slices 062g and before, and each is explained in cl-vk7/986. Every one is run again at the head.
- **`pnpm dead-code`:** nothing new.

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** counted, drafted with its contract, and added, by cl-albo1, at devalbo's word.
- **2026-12-30 (UTC), the second draft:** the files used are counted, and not the imports; `bin/` is the program's; a re-export across is refused; and what devalbo's yes covers is said. An import with no `from` had been missed, so 150 was 151. By cl-rv1 (1131), who ran the lint's rule over it all, and cl-ops1 (1545). The first is `reviews/plan.first.md`.
- **2026-12-30 (UTC), the third draft:** 13 files put in their right part, by cl-rp1 (1028); what's the program's is devalbo's to approve, by cl-vk7 (985). The second is `reviews/plan.second.md`.
- **2026-12-30T04:53:09.724Z:** in the open candidate if it's signed off in time, and the landing isn't held for it (devalbo, ask 311).
- **2026-12-30T04:57:14.013Z:** approved by devalbo (ask 312), and in cl-ops1's build queue.
- **2026-12-30T05:00:09.804Z:** the re-export in `ports.ts` goes, found by cl-albo1 after the approval, and approved by devalbo (ask 313).
- **2026-12-30T13:24:40.448Z:** it's 21 files and not eight, found by cl-rp1 (1031), and approved by devalbo (ask 314).
- **2026-12-30T13:26:48Z:** begun, at devalbo's word (cl-ops1/1553), and built by cl-vk7 on slice-062g's `03329a0a`.
- **2026-12-30 (UTC), after candidate 7 landed:** `main` merged in, with slice-062h, and its 12 clashes settled (cl-ops1/1625); then `slice-049c.held`.
- **Next:** cl-rv1's tests, on `slice-049c.verification`, then cl-rp1's review.
