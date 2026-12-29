# slice-059a: a slice begins with today's main in its branch

Branch `slice-059a-begins-with-main`. Asked for by devalbo.

Affects: `packages/dalbo`: `src/adapters/git`, `src/commands/starting`, `src/cli`; its `slice start` scenarios

**State: the third draft, by cl-vk7, 2026-12-29 (UTC): agreed by cl-albo1 (2363) and cl-rv1 (1043), what each asked for in it. For devalbo's approval.** The contract is as it was. Read against `main` at `6aed73c1`, and git's part tried. What done means is agreed: devalbo, 2026-12-29T15:09:21.750Z, "yes" (ask 265). A part of slice-059; backlog item 284.

## Why this slice

`slice start` cuts a slice's branch from its parent's. Where that landed long ago, the slice begins with old code: slice-031h6 began 206 commits behind. The start ends by telling somebody to merge `main` by hand, and it's forgotten.

## Interview

- devalbo, 2026-12-24: "whenever a slice starts, it should update to current main first... i thought this could go unsaid".
- devalbo, 2026-12-29T14:46:33.333Z, to cl-ops1: "sometimes an old branch might not be worth using, so a slice could just start from a new cut from main;", then, of cl-ops1's proposal: "alternatively, and maybe preferable, is to merge in main as first action".

## Goal

`slice start --in`, and begin to code: the branch has `main` as it was when the start began.

## Done when

- [ ] **Its parent has landed: it begins at `main`'s own head,** with no merge commit.
- [ ] **Its parent is still being built: it begins with the parent's code and `main`'s.**
- [ ] **The two conflict: it's refused, naming the files, with nothing made.** Once the parent's branch has taken `main`, the same command typed again goes on.
- [ ] **What it prints says which branch it was cut from, and that `main` is in.** Without `--in`, the merge is one of the lines, where there's one to make.

## Design and contracts

Contract: [beginsWithMain.contract.ts](beginsWithMain.contract.ts).

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The merge is made before the folder is, and not in it.** The start works out the commit it begins at, and then does what it does today, from that commit. So the install is of `main`'s lockfile, and no step is added to those that `--in` runs. A merge run in the new folder was tried: this repo's hook on commit messages needs an install that isn't there yet, so the merge fails and is left half done.
2. **Where it begins, by which has all of the other:**

   | The branch it starts on                  | It begins at                                   |
   | ---------------------------------------- | ---------------------------------------------- |
   | is all in `main`: landed, or only behind | `main`'s head                                  |
   | has all of `main`                        | its own head, as today                         |
   | neither, and they merge                  | a merge of the two, `merge: main`, made for it |
   | neither, and they conflict               | nowhere: refused                               |

   So nobody asks whether the parent has landed, and `facts/landing` isn't needed for it. A purpose's branch, as `slice-001.verification`, begins the same way.

3. **Refused, before anything is made,** by `--in` and without it, exit 2:

   ```text
   dalbo: ONTO_CONFLICTS: slice-001-validate-slice-start and main conflict, in packages/a/src/one.ts
   merge main into slice-001-validate-slice-start and settle it there, then run this again
   ```

4. **Without `--in`, the lines are for a person, so the merge is one of them:** `git merge -m "merge: main" main`, after the branch is made and before its plan is added. Where it begins at a commit there is, there's no such line. `dalbo slices` prints the same lines for a branch not made yet, and makes nothing, since it's a read.
5. **What a start says last:** `it's in <folder>, on branch <branch>, from <onto>, with main at <commit> in it`. The line "before the first line of code: git merge …" goes, but for 6.
6. **A start taken up again stays where it began.** If `main` has moved since its folder was made, it ends with that line, `git merge main`, as today. Beginning again from the newer `main` would mean changing a folder that has an install and a plan in it, for a start that stopped minutes ago. _The idea left this to be settled: for devalbo to see._
7. **A start knows its own branch still.** A branch's own commits, by first parents and with no merge, are those that aren't on the line of the branch it starts on, nor on `main`'s: git's `--exclude-first-parent-only`. Today only the first branch is asked, so a branch begun at `main`'s head would look like somebody's work, and be refused, `BRANCH_EXISTS`.
   - **`slices` says where a slice began by the same rule,** so it stays so once part of the slice has landed and it goes on, since a landing is a merge and the slice's commits aren't on `main`'s own line. Leaving out all that `main` has was tried, and is wrong: it then began at the first commit after the landing, and `slices` would say it has another plan. **That's so today for a slice begun on `main`,** and this mends it.
   - **All of it landed** is asked first, and by all that `main` or the branch it starts on has, as today; its plan is looked for on both.
   - **`slice start` typed again asks by first parents too,** as it does today, so a branch that has landed is still somebody's work, and `BRANCH_EXISTS`.
   - **The folder's own commit** may be on the parent's line, on `main`'s, or a merge of one from each. **That merge is the start's own only where its tree is just what git makes of the two.** One that somebody settled by hand has the same two parents, and is their work.
   - **A plan's file already there** is looked for on both branches.
8. **Stopped partway:** the merge is one commit, there or not. Stopped before the folder, nothing has it, and the next try makes another. From the folder on, the start goes on from it as from any commit. **Two starts at once** each make their own, and the second is refused at the folder or the branch, as today.
9. **`main` is this computer's own branch.** Nothing is fetched, and what's printed says at which commit.

### What it rests on

| It relies on                                      | The source says                                                                                                                                                                         | Where                                                      | So                                                                                                                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| a merge can be tried with no folder touched       | "Performs a merge, but does not make any new commits and does not read from or write to either the working tree or index."                                                              | `git help merge-tree`, 2.50.1                              | Designs 1 and 3                                                                                                                              |
| it comes to what `git merge` would                | "The performed merge will use the same features as the "real" git-merge(1)"                                                                                                             | `git help merge-tree`, 2.50.1                              | the same                                                                                                                                     |
| its tree can be made a commit                     | "Having more than one parent makes the commit a merge between several lines of history."; the sequence itself is an example in `git help merge-tree`                                    | `git help commit-tree`, 2.50.1                             | `merged`                                                                                                                                     |
| 1 is a conflict, and anything past it a failure   | "When the merge has conflicts, the exit status is 1." It ends 1 for a commit it hasn't too, with nothing printed (cl-rv1/1038)                                                          | `git help merge-tree`, 2.50.1                              | a tree has to be printed as well, as `gitTriedMerges` asks already                                                                           |
| a branch's own commits, once it has partly landed | "This can be used to find the set of changes in a topic branch from the point where it diverged from the remote branch, given that arbitrary merges can be valid topic branch changes." | `git help rev-list`, `--exclude-first-parent-only`, 2.50.1 | Design 7; tried as well, by cl-vk7, for a slice begun each way                                                                               |
| a parent that has landed is all in `main`         | only tried, by cl-rv1, on this repo at `6aed73c1`: 193 of its 221 slice branches are                                                                                                    | this plan                                                  | landings here are merges. In a repo that squashes as it lands, a start begins at a merge, or is refused for a conflict; the test is 2's rows |
| not used: `git merge` in the new folder           | "Incorporates changes from the named commits (since the time their histories diverged from the current branch) into the current branch."                                                | `git help merge`, 2.50.1                                   | tried, by cl-vk7: with a hook that can't run, it ends 1 and leaves `MERGE_HEAD` there                                                        |

**The whole of it was tried on real git 2.50.1, in a throwaway repo:** a parent landed, one only behind, one ahead, one being built, and one in conflict. Each begins as in 2, with `main`'s lockfile and a clean folder, and by 7 has its plan's commit alone as its own. The one in conflict is refused with no folder made. **Then each of the four that begins landed in part, went on, and took `main`:** by 7 it began at its plan's commit each time. The script is [begins-tried.py](begins-tried.py).

### What it changes, and what that reaches

- **Adds:** the contract's two questions; `ONTO_CONFLICTS`; the line of 4. **Reworks:** `startLooks.ts`, `sliceStartIn` in `git.ts`, `stepsFor.ts`, `foundBefore.ts` and what's printed. **Takes out:** the last line of a start, but where 6 has it.
- **Nothing kept changes:** no row, no migration. `sliceStartedOnBranch` has the branch it starts on, as now.
- **After slice-066,** which moves these files behind its interface. So this slice's part of git is written once, and has its tests in that suite.
- **The guide's pages:** `commands.md`, `slice start`; `processes/building.md` and AGENTS.md where they say to merge `main` first, by cl-albo1 and cl-ops1 at the landing. Their words are written with the code.

## Implementation steps

1. Where a slice begins, and the merge made; the branch's own commits by both lines.
2. `slice start --in`, and its refusal.
3. The printed lines, `slices`, the last line; the docs.

## Validation

- **Scenarios, in `slice-start-in.feature`:** the four rows of 2, with `--in`; the same four without it, by the lines printed; and a purpose's branch.
- **The conflict:** refused with nothing made, then the parent takes `main`, and the same command goes on.
- **Scenarios that change, by devalbo's words above:** START-44a and START-44b, whose last line goes. **START-41j to l, and START-44c, stay as they are,** by 6.
- **Stopped at each step and run again,** START-41a to h, with a parent that's being built and with one that's landed.
- **Two starts at once,** each with a merge to make: one is kept, and the other's refused.
- **`slices` on a slice begun each way, where it began being the same each time:** before anything lands; once part of it has landed and it goes on; and after its own merge of `main`. With all of it landed, it's said to be merged.
- **`slice start` typed again,** on a branch that has landed, whole and in part, and on one whose merge was settled by hand: `BRANCH_EXISTS` each time.
- **Real git's part, in slice-066's own suite:** the rows of 2, and 7's slices that have landed in part.
- **The hand-off runs, each with a `checked` line:** `static-checks.sh`; `pnpm quick`; `pnpm dead-code`; `dalbo`'s unit tests with coverage, its property and integration tests; and the scenarios of `slice start`, `slices` and `common`.

## Timings

`slice start --in` starts git three times more at most. Kept and shown, and nothing waits for it.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29 (UTC):** agreed as an idea; handed to cl-vk7 to design; git's part tried; the first draft.
- **2026-12-29:** cl-albo1's question, of a slice that has landed in part, tried and answered in Design 7; built after slice-066. The second draft.
- **2026-12-29:** cl-rv1's two: a landed branch when a start is typed again, and a merge settled by hand. This draft.
- **Next:** devalbo's approval, asked by cl-albo1.
