# slice-059a: a slice begins with today's `main` in its branch, and nobody has to merge it by hand

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-29 (ask 265); to be designed. Added 2026-12-27 as "slice start asks whether the parent has landed, and starts from the right branch"; backlog item 284.

## In devalbo's words

- 2026-12-29T14:46:33.333Z, to cl-ops1: "sometimes an old branch might not be worth using, so a slice could just start from a new cut from main;". Then, of what cl-ops1 had proposed: "alternatively, and maybe preferable, is to merge in main as first action" (cl-ops1/1367).
- 2026-12-24: "whenever a slice starts, it should update to current main first... i thought this could go unsaid".

## Definition of done

1. **What can somebody do then that they can't now?** Start a slice with `slice start --in`, and begin to code: its branch has `main` as it is that minute, whatever it was cut from.
   - **Its parent has landed:** it's the same as a new cut from `main`, with no merge commit.
   - **Its parent is still being built:** it has its parent's code and today's `main`.
   - **The two conflict:** the start stops, says which files, and leaves no half-done merge. Once the parent's branch has taken `main`, the same command typed again goes on.
   - **What it prints says which branch it was cut from, and that `main` is in.** Printed for a person to run, without `--in`, the merge is one of the lines.
2. **How would we see that it's so?** The next slice started under a landed parent is at `main`'s head, with nothing done by hand. Today slice-031h6 began 206 commits behind.
3. **What isn't part of it?** The slice's contract brought with its plan (item 302). `--onto`'s refusals, which stay.

## Agreed

devalbo, 2026-12-29T15:09:21.750Z: "yes".

## For the design

- **Designed by cl-vk7** (devalbo, 2026-12-29, about 16:30 UTC, mid-turn: "yes, hand over design work to vk7... you'll still need to review/approve, so that's OK"); reviewed by cl-albo1, who asks devalbo's approval.

- **A landed parent's branch is all in `main`, so the merge only moves it forward.** Looked at 2026-12-29: every landed slice's branch of 044, 047, 059, 062, 063 and 031h that was tried is an ancestor of `main`, but for side branches that were never landed.
- **The merge goes before the install,** or the install is of the older lockfile. The steps today are the folder, the install, the plan, the branch.
- **Two scenarios say otherwise now, and change by devalbo's word above:** START-41j to l, "the start stays at the commit it began from", and START-44, "before the first line of code: git merge main". What a start taken up again does when `main` has moved since is to be settled.
- **What reads where a slice began** (`sliceStart` of the VCS part, `slices`) has to see past a merge commit.
- **A merge that stopped is one more place a start is left partway:** a test stops it there and runs it again, and one has two starts at once.
- **`facts/landing` (slice-059) may not be needed for it:** the merge comes to the same either way. If so `dead-code` goes on listing it till slice-059b.
