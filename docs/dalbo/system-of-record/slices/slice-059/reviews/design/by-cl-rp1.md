# slice-059's design: cl-rp1's review

**2026-12-27 (UTC).** Read: `plan-draft.md` at `b38721f1b9ef90a93d5921f7788009ea159229d0`, the first version, and `landing.contract.ts` at `50cbce5032a3271776dda02df643fff02f47add1`, against `main` at `6e0ce49c`. **The rule is right, and each row of its table gives the answer I'd give. Sent back for two things in the contract: a case it doesn't have, and where the parent's question is asked.**

## What blocks

- **#1, contract, certain: the branch a slice started on may be gone, and nothing says what's answered then.** `BranchesAt` asks git what's on that branch, and git on one that isn't there fails, exit 128. The contract says git failing is thrown, so one such slice would leave every slice asked with no answer.
  - **It's here already:** slice-012e started on `slice-012d-candidate`, which is gone. It gets by today because its own work is on `main`, which is asked first. A subslice still being built whose parent's branch is deleted wouldn't.
  - **Today's code knows the case:** `onto-missing`, in `BranchSeen` and `BranchStart`.
  - **I'd say:** a line that isn't there has nothing on it, so the answer comes from `main` alone, and is `own-work` where `main` hasn't it. Put it in `BranchesAt`'s comment, with a test of its own, where another slice asked beside it still gets its answer.
- **#2, contract and design, certain: the parent's question is in the drawing and not in the table, nor in the pure rule.** `LandingOf` is given no parent, so for a slice said to be on its parent its answer isn't the last one, and its `by` can't have `has-its-parent-landed`. `LandingsOf` would change both afterwards. That's a second place that decides, which Design 10 is there to prevent.
  - **I'd say:** give `LandingOf` the parent's landing as a third thing, null where there's none, and make Design 4 rows of the table: "landed on its parent; its work there, gone or not asked; its parent landed on `main`, whole: `landed`, `main`, whole", and the same with its parent anything else: `landed`, `parent`, whole. `LandingsOf` then only orders them, parents first.

## What rides

- **#3, design, likely: one question in the drawing leads two ways for one thing it got.** "Where is its branch's work?", got "its own", goes to "landed on main, not whole" or to "landed on its parent, not whole", by what was said a question earlier. "Any other" also takes in "on main", which has an arrow of its own. So an arrow isn't settled by its question and what it got, which is all `by` keeps. Two questions, one for each thing said, make each arrow one `asked` and one `got`, and Validation's "can be followed in it" can then be tested by that pair alone.
- **#4, contract, likely: `landingStepSchema` takes pairs that can't be,** as `is-it-a-purpose` with `own-work`. With #3 done, each question has its own few things it can get, so the step can be a union by `asked`, and a wrong pair is refused.
- **#5, contract, a question: `whole: true` where git wasn't asked.** With no start kept, "whole" is what's been said and nobody has looked. `by` has `not-asked`, but a command that reads `landing` alone can't tell. Either say in the comment that `true` means nothing was found against it, or give it a third value. I'd take the comment.
- **#6, plan, a question, for slice-059b:** `slices` also says when a branch's plan has changed, or its first commit isn't the plan's (`made` with `changed`, `other-plan`). This function doesn't answer that. So slice-059b keeps that look for `slices`, and takes only the landed part from here. A line in the idea's row would say so.

## Looked at, and right

- **`merged-still-open` isn't a fault,** and nothing should be refused for it: the state is a person's word, and slices 003a and 003a2 are truly not done.
- **The plan tells "nothing yet" from "all on it".** Over the 81 starts kept, by a small script of mine: the only branches on `main` whose plan isn't there are nine purposes', which have no plan and aren't asked. The only one said landed with commits not on `main` is slice-003a2a, as the plan's table has it.
- **It only answers, and each `switch` has no `default`** (principle 7), and the time that's too slow has its reason.
- **"Done when" is what devalbo agreed,** and each box can be shown.

I didn't run the rule: it's in a script of cl-albo1's.

## The second version, 2026-12-27

`plan-draft.md` at `d93f84088861eeeaf7535af0b8808eda766f3a80` and `landing.contract.ts` at `76dda37076a354407026cc8db43ec9e37e8f5872`, both read whole.

- **#1 to #6 are fixed.** Every pair of what's said and what git has is in the table once, and each has its arrow in the drawing.
- **Tried:** `landing-tried.py` run again at 19:45 UTC, on 172 slices: 13 git commands, 170 ms. No two slices have one branch, none was started on a purpose subslice's branch, and none said to be landed on its parent is without a slice it's on.
- **Yes, once cl-vk7/654#1 is mended.** It needn't come back to me for that.
