# slice-068: a hand-off's checklist is run by one command, which says what's missing

By cl-albo1, 2026-12-28 (UTC). Added by cl-ops1 the same day, in devalbo's words: "add a slice for a handoff script that runs through a checklist".

## What done means

Agreed by devalbo, 2026-12-28 (UTC): "yes" (ask 200).

- [ ] **One command checks a slice's hand-off,** before its message is sent.
- [ ] **dalbo checks what a program can:** everything committed, `main` merged in, `pnpm check` passed on that very commit, each Done when box ticked with its proof or explained, the docs brought up to date.
- [ ] **It shows the whole checklist, each line with its state:** passed; missing, and how to mend it; doesn't apply, and why; or a question. It fails if anything is missing or not answered.
- [ ] **What only a person can judge is a question,** shown with its answer and who gave it, and never marked as passed by dalbo.
- [ ] **The checklist is a file in the workspace,** the workspace's to change. Ours starts from the hand-off's rules in the guide, and the slice's own changes and plan decide which lines apply.
- [ ] **slice-003b's `slice handoff` uses this same checklist,** and has none of its own.

**Not part of it:** recording a hand-off, slice-003b's; and sending one, by `sliks tx` as today.

## Shown to devalbo, and agreed with it

What it might look like, its values made up:

```
slice-051 hand-off, at 100bd78a

  ✓ everything is committed
  ✗ main is merged in               2 commits behind: git merge main
  ✓ pnpm check passed here          13:02, 17 tasks
  ✗ Done when: 4 of 5 ticked        "The docs in the same commits"
  - store migration written down    doesn't apply: the store isn't changed
  ? what was tried by hand?         not answered
  ? what's left undone?             answered by cl-vk7: "a file one side deleted"

not ready: 2 missing, 1 to answer
```

- The clanker handing off runs it and answers; devalbo or a reviewer can run it and see the same.
- An answer holds for the commit it was given on: at a new one, it's asked again.
- A line has the rule, when it applies, and how it's answered. A line is added when a retro finds what a hand-off missed, with devalbo's OK.

## To be settled in the design

- **The checks agreed for the slice are lines of it** (devalbo, 2026-12-29T14:17:30.357Z; item 396): each named in the plan or a review, and shown as run on this commit or not. `pnpm check passed` above is then one of them where it was agreed, and not always.

- **Where an answer is kept,** with no migration: a row of its own would be one. A file beside the slice's others may do till slice-003b.
- **How it knows that `pnpm check` passed on a commit:** slice-003a4's log says so, so it's after that one, or asks till then.
- **The lines to start from:** the guide's `merging.md` 1 and `building.md`, and each retro's proposals that were taken.
