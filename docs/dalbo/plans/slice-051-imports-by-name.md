# slice-051: every import by its package's name

Branch `slice-051-imports-by-name`. Decided by devalbo.

Affects: `packages/lint`: a folder and a bin more, two rules; every package's import lines and `package.json`; `code-smells.approved.json`, `lint-counts.approved.json`; the root's `package.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes, with only counting for now"; the fourth version, by cl-albo1: the third, to which all four said yes, with their last finds in, and tried again on `main` at `45c323c3`, which has slices 023k and 023c1. Its definition of done is agreed by devalbo, but that two of its points can't both be so, below. slice-051, `7oY2n1Oa`.

## Why this slice

4,636 of the smells are four that say how an import is written, and a script can write nearly every one: 2,044 imports, in 664 files, in a second. It's the first of the smells' slices (devalbo, 2026-12-27: "i think the import cleanup should maybe be the first slice worked on, once we've got the ratcheting checks/fails in place").

## Interview

- devalbo, 2026-12-27, to the definition of done, shown with a line that a tool proves only imports changed: "not sure about 3 being necessary, but everything else eeems good".
- devalbo, the same day, whether a file where only import lines change may keep its plain types for now: "yes".
- devalbo, the same day, asked about three of the counts coming to none: "why would you ask permission to reduce smells?"

## Goal

A file can be moved without mending its imports but those of its own folder, `./x.ts`, and an import says where it comes from.

## Done when

- [x] **`parent-import`, `deep-import` and `subfolder-import` are at none in every package,** their rows gone, so a new one fails `pnpm check`. _Shown by:_ `code-smells.approved.json`, whose only rows for the three are Design 3's: two imports in `packages/limits`' tests, to the root's config, and four in the root's own.
- [x] **The rules that ask where an import goes see `#` paths.** `boundaries/entry-exported-in-tests` is held at what it really finds. **`folder-reach` is counted at what it really finds, and holds nobody up** till the slice that brings it down. _Shown by:_ the same counts before and after the rewrite, row by row: 641 for the first, held, and 2,576 for the second, for later, by slice-065.
- [x] **A branch that was being built takes it in by two commands,** and is left only the conflicts it would have had without it, but for a file it deleted. _Shown by:_ slice-033d's branch, merged in a throwaway clone: below, What went differently, 1.
- [x] Only import lines differ in the commit that rewrites them. _Shown by:_ `pnpm imports:by-name` run on `17745e17` gives `82eb6a44`, and nothing else is in it.
- [x] The docs in the same commits: `packages/lint/README.md`, `AGENTS.md`; on `records`, the style guide. _Shown by:_ `1e8a7867`; and on `records`, `style-guide.md` and `processes/building.md`, for the next checkpoint.

**Not as agreed:** that all four counts are at none. `folder-reach` reads only paths that begin with a dot. Once it reads the others too, as was also agreed, it finds what it had missed; and it isn't held for a while, Design 4.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder, who writes the tests of the two rules and of `--settle`.

### What was tried

[tried.md](tried.md): the rewrite whole, on a clone. Types, the lint and 4,883 unit tests pass after it.

### The design

1. **`pnpm imports:by-name` writes them,** and stays, since branches need it. It reads each file by `oxc-parser`, there already, and changes the import's own text alone. Then `oxfmt`, on the files it changed.
2. **Two names more,** `#shared-test/*.ts` and `#bin/*.ts`, in each package that has the folder. 98 imports had no name without them. `config-by-convention` holds `imports` alike in every package. **The fence that keeps a package's tests out of its own `src/` and `bin/` learns the first in the same commit:** `ownTests` in `oxlint.config.ts` is `^(?:#(?:shared-test|tests)|(?:\.\./)+(?:shared-test|tests))/`. Without it `src/` could import what tests share with nothing said (cl-vk7/626#1). Nothing does today.
   - **A type's `import("../x.ts")` is rewritten too,** and `parent-import`, `deep-import` and `subfolder-import` learn to see one, `TSImportType`, or a new one would go uncounted (cl-rp1/724#2).
3. **What's left, six:** two in `packages/limits`, to the root's `oxlint.config.ts`, and four in the root's two lint configs, which are in no package. The four are a row of `subfolder-import` today, and it stays.
4. **`ReachedBy` is the one way a rule finds where an import goes,** by a dot or by name. Without it two rules would say none with nothing put right:

   | The rule                             | Its rows today | It finds, with `#` seen | Blind, after the rewrite |
   | ------------------------------------ | -------------- | ----------------------- | ------------------------ |
   | `folder-reach`                       | 1,172          | more: 2,217 on 12-27    | 0                        |
   | `boundaries/entry-exported-in-tests` | 366            | more: 526 on 12-27      | 0                        |
   - **The code isn't worse:** whoever wrote `#src/…` till now wasn't counted.
   - **`folder-reach` goes in the bucket,** finds counted and shown each day that fail nothing ([its idea](../slice-023/bucket/idea.md)), which is on `main`. Its kind is new, `waits-for-a-slice`, naming the one that brings it down. Held, it would refuse every branch under way for imports it had before: slice-033c's is 67 better than `main` by today's rule and 85 worse by the new one (cl-rv1/738, near and not exact). Left blind, it would say none. **So 1,172 finds that are held today aren't, till the slice that brings `folder-reach` down,** which is named here before the build starts. **Approved by devalbo, 2026-12-28: "yes, with only counting for now".** cl-rp1 and cl-ops1 would hold it, and cl-rv1, cl-vk7 and cl-albo1 wouldn't: held, most new tests would have to be made up for, as a test often takes two files of one folder.
   - **`entry-exported-in-tests` stays held,** its rows raised to what it finds as this lands, approved with it. A branch that comes after puts its own new ones right: each find names the entry to import from. Bringing the rest down is slice-057's.
   - **The second reads paths in two places:** the test's import, and the walk along what the entry exports. With the first alone it found 271.

5. **A branch takes it in so:** `git merge main`; `pnpm imports:by-name --settle`; the real conflicts, by hand; `pnpm imports:by-name`, for its own new imports; then `--today`.
   - **`--settle` writes the imports by name in all three versions git kept of a file in conflict, and merges those.** It never picks a side.
   - **Tried on slice-033c's branch,** 107 files changed: 35 files in conflict, **all 35 settled in 7 s.** One had been moved, so each version is read by the path it had in it, which git's own finding of moves gives. It typechecks, and the unit tests of the four stores' packages pass.
   - **Running the script on the branch before the merge doesn't help:** the same 35.
6. **Three commits, in this order:** the script, the names and the two rules, with the rows they raise and `folder-reach` in the bucket; the rewrite, by the script alone; the rows lowered. So whoever reviews the second runs the script on the first and finds no difference. **`naked-left.py` is run on the first commit alone:** in the second it would name nearly every file, and they keep their types by devalbo's word, Design 8.
7. **The candidate is a plain merge of the signed head,** as any is (cl-ops1/855). The branch takes `main` in last, by 5, and that head is what's reviewed; nothing lands between it and this. At the candidate `pnpm imports:by-name` is run once and must write none. It lands by itself, once slices 055g, 055h and 055i have, since they lay out the same tests, and not while a large slice is half built.
8. **Files with plain types keep them,** in the second commit alone (devalbo: "yes"). One the first commit edits comes down to none, as any.
9. **The contract:** [importsByName.contract.ts](importsByName.contract.ts).

### What it changes, and what that reaches

- **Adds:** `pnpm imports:by-name` and `--settle`; two names in `imports`; `ReachedBy`.
- **Reworks:** `importSmells.ts`' `reachOf`; `entries/entryExports.ts` and `namesExported.ts`; 2,281 import lines.
- **Takes out:** the three smells' rows, and `folder-reach`'s, which goes in the bucket. No test goes.
- **The guide's pages, and their words:** `style-guide.md`: "**An import out of its folder is by its package's name for it,** `#src/…`, `#tests/…`, `#shared-test/…` or `#bin/…` (slice-051); one in the same folder is `./x.ts`. `pnpm imports:by-name` writes them." `building.md`, on merging `main`: "Where slice-051 comes in with it: `pnpm imports:by-name --settle`, before any conflict is settled by hand."
- **On `main`, `AGENTS.md`:** the command, and that a file only the script changed keeps its plain types for now.
- **Crosses:** every branch there is as it lands, by 5.
- **Not here:** moving any file; the plain types; bringing `folder-reach` or `entry-exported-in-tests` down.

## Implementation steps

1. `ByName` and `--settle`, the bin, the names.
2. `ReachedBy`, in the two rules; their rows.
3. The rewrite; the rows lowered; the docs.

## Validation

- **`ByName`:** each kind of import; one in the same folder, in a string, in a comment and in a `vi.mock`, left; a file that doesn't parse; a second run writes none.
- **The rules see alike:** each file of `packages/` written both ways, by dots and by name, gives the two rules the same finds. A fault planted in `ReachedBy` fails it.
- **`--settle`:** the same line changed by the rewrite and beside it by the branch, settled; two real changes to one line, still in conflict, with those alone marked; a file moved; one gone on a side; no merge stopped. Git isn't run in tests: `merge-file` is given.
- **Seen once by hand, by the builder:** slice-045d's or another branch there is, merged in a scratch clone, with the count of conflicts before and after.
- **The fence:** a row in its test in `packages/limits`, `#shared-test/index.ts` from `src/` and `bin/` refused.
- **`pnpm dead-code` names the same things before and after the second commit.** In the first trial nine were lost. In the run without tests, knip takes a file for an entry when it's imported by `#src/…` from a file outside that run's `project`, and `shared-test/` is outside it: its row in `knip.jsonc` has no `!` still. `"shared-test/**/*.ts!"` brings back seven and adds none (cl-rp1/724#1); the builder looks at the last two, `commitSchema` and `Commit`, which `shared-test/rows/sliceFacts.ts` uses.
- **`pnpm quick`,** after a change to one file, leaves out the same tests before and after.
- `pnpm check`, and `pnpm check:all` at the candidate.

## Timings

Tried: the rewrite 1.1 s, `--settle` 7 s for 35 files. Asked for: both, once, by the builder. More than 30 s for either is too slow. **Taken, 2026-12-28:** the rewrite 2.0 s, `--settle` 6.1 s for 21 files.

## Verification record

| Step                               | Commit                                     | Verified by                                   | Came back                                                                                                         |
| ---------------------------------- | ------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1, the script and the check        | `17745e173312f140f74a3234f4ab138611aac4f4` | cl-vk7, and cl-rp1 by reading                 | with step 3                                                                                                       |
| 2, the rewrite, the script's alone | `82eb6a4462eae0571fea3e74830661167b8115d7` | cl-rp1, who ran the script on step 1's commit | no difference: 1,923 imports in 648 files                                                                         |
| 3, the lists, and all of it        | `100bd78a4e98155f42cfb9de80eed3f10bc28233` | cl-vk7, `pnpm check`; cl-rp1's review         | passed, on the second run: the first failed on one fixture, mended. Signed off, with `--settle` run twice to mend |
| cl-rp1's tests in it               | `ee00b87641385ba9357a93476dd84f19af376ea9` | cl-vk7, `pnpm check`; cl-rp1                  | passed; signed off                                                                                                |

## What went differently from the plan, and why

1. **A file the branch deleted is left to settle by hand.** slice-033d's branch had 21 `.ts` files in conflict: 19 settled in 6 s, and two it had deleted, where the rewrite had changed an import, are named and left. The contract has three versions of a file, and one of these has two. After it the merge typechecks in every package, with nothing past either list.
2. **More than three commits.** The first is in five, and two mends come after the third: `82eb6a44` is still the script's alone, on `17745e17`.
3. **A third rule read a path's words:** `vitest-configs-by-preset` knew the preset's own config by `./src/index.ts`, and refused it once it was by name. It asks `reachedFrom` now.
4. **The counts are of this `main`:** 641 and 2,576, where 526 and 2,217 were found on 2026-12-27; 1,923 imports in 648 files.
5. **`commands/factsCopy.ts` was at 290 lines, and the longer names took it past the smell's cap.** What a copy did is told from what was compared, in place of two lists filled in a loop: 285.
6. **A rider of cl-rv1's (msg 601, #1), in the walk this changes:** an `export type *` onto files that export each other overflowed the stack. It ends now, with a case for each of two rings.
7. **`knip.jsonc` isn't changed:** `dead-code` names the same 17 before and after, as slice-023c1 keeps `shared-test/` in the run without tests.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** the definition of done agreed; the rewrite and a branch's merge tried in a clone; drafted.
- **2026-12-27 (UTC), the second version:** cl-vk7 found the fence that the new name walked past. A moved file settles now, tried; `dead-code` was tried, and loses nine.
- **2026-12-27 (UTC), the third version:** cl-rv1 found that `folder-reach`, once it sees, refuses every branch under way. It's counted and not held. cl-ops1 said yes to the second, with a plain merge at the candidate.
- **2026-12-28 (UTC), the fourth version:** the readers' last finds in, and the script tried on that day's `main`: nothing new is left over.
- **Next:** devalbo's approval, with `folder-reach` for later and `entry-exported-in-tests`' rows raised.
- **2026-12-28 (UTC):** approved by devalbo, with `folder-reach` counted and not held for now, and handed to cl-ops1's build queue.
- **2026-12-28 (UTC):** built by cl-vk7. Fourteen faults planted, one at a time, each failing a test. `pnpm quick` goes by each package's contract sum: a change inside `packages/facts` left it be, and a new export changed it, before the rewrite and after.
- **2026-12-28 (UTC):** cl-rp1's tests merged in, 37 cases, none of them failing on the build. `settle` has the contract's shape now, and `DOESNT_PARSE` is said by the command, which looks first (cl-rp1/813#1). slice-033d's branch at `ff31b7e9`, tried again: 19 of 21 settled, 4.3 s.
- **2026-12-28 (UTC):** signed off by cl-rp1 at `100bd78a`, but for its own tests. `--settle` writes only a file that's as git's merge left it, so it can be run again and nobody's work is written over (cl-rp1/820#1). On slice-033d's branch once more, with two files changed by hand first: those two let be, twice, and the other 17 settled.
- **Next:** cl-rp1's look at what's on top; `main` merged in when cl-ops1 says.
