# slice-003b: notes for its plan

Associations recorded as they were seen ([P41](../../../../guide/practices.md)): pointers for the
plan of slice-003b, hand-off and review at an exact head, each a pointer, not a decision.

- **A new head with no record of how it came** (devalbo, 2026-12-12, after slice-002's branch had
  `main` merged in for its third interim landing: "so there should have been a review before the
  merge just now, marked by the dalbo record itself, right?"; then "add that gap to the backlog").
  The merge needed no review: an owner merging its parent or `main` into its own branch is allowed
  (AGENTS.md), and what came in was archives. But nothing in dalbo's record says `0564172` was a
  merge from `main`, nor that it moved the branch past the `cb1ff51` cl-rp1 and cl-rv1 approved:
  only the commit's subject and cl-albo1's msg 81 say so. So a reviewer, or a guard, can't tell
  from the record whether a head's changes since an approved one are reviewed work, a merge of its
  parent, or something new. For 003b: a merge of the parent into a slice's branch recorded as a
  fact (what was merged, from which commit), `handOff` naming the approved head it follows and
  what lies between, and `every-review-approves-at-head` (formats.md) able to say "approved at
  `cb1ff51`; since then, a merge of `main` and these files". **A backlog item when slice-002's
  branch next changes,** after its third interim landing, which pins it now.
