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
  fact (what was merged, from which commit), `mergeRequested` naming the approved head it follows and
  what lies between, and `every-review-approves-at-head` (formats.md) able to say "approved at
  `cb1ff51`; since then, a merge of `main` and these files". **A backlog item when slice-002's
  branch next changes,** after its third interim landing, which pins it now.

- **Attesting: work said good at a commit, the message and the record one act** (devalbo, 2026-12-13: "yes, add
  the sign-off to slice-003b's notes"; then the interview below; found by setting the
  [commands beside the processes](../../../../guide/commands.md#the-commands-by-process-and-role)).

  | Asked                                           | devalbo, 2026-12-13                                                                                                                                                                                  | Leads to                                                          |
  | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
  | How should dalbo record a sign-off?             | "this is more an attestation by the verifier to the reconciler that the tests should be good at a given commit... the message alerting them the work is ready should be the same as the attestation" | the done message is an attestation                                |
  | Does it replace the later sign-off?             | "keep both because work might be done in reconciliation that should be checked for alignment by verifier"                                                                                            | the verifier attests twice: its tests, then the reconciled result |
  | One command, or a message with a commit?        | "one command, but there could be an associated message"                                                                                                                                              | `dalbo slice attest`, its message optional                        |
  | The builder's done too?                         | "Yes, the same command (Recommended)"                                                                                                                                                                | the builder attests its build                                     |
  | The reconciler's merge into the slice's branch? | "Check it at the hand-off (Recommended)"                                                                                                                                                             | no command; `dalbo handoff` checks                                |

  **For this slice's design:** `dalbo slice attest <slice>`, run by whoever attests, as itself; it shows up in the
  reconciler's inbox as a message does. `dalbo handoff` refuses a slice whose branch isn't at the commit the
  verifier signed off, or a clean merge past it (as an approval carries, the note above). **Still open:**
  whether a slice with no reconciliation needs one (nobody named).

- **Its facts are slice-003a2a's,** which builds every fact at once: `workDone` and `workAccepted`, approved by
  devalbo, 2026-12-13 ("yes, approve the new facts and the renames"), in formats.md and that plan.
- **The merge's facts are named for it** (devalbo, the same day: "handoff and review are a little ambiguous in this
  context of slice state"): `mergeRequested` (was `handOff`), `mergeReviewAsked`, `mergeReviewed` (was `review`),
  `findingSettled`. **This slice names the commands,** `dalbo handoff` and `dalbo review` until then: a command's
  noun is its concept's.
- **`dalbo finding`: parking one is close to effortless** (devalbo, 2026-12-13: "in theory, no work should be "unplanned" or "a surprise" - the goal of this tool is to decrease friction and process enough that spinning up a place to park any kind of finding from anywhere is close to effortless"). Only the words are asked:
  `dalbo finding "<what>"`. The rest is worked out, and can be given:
  - **about:** the slice of the branch it's run on; `--about` names something nearer. On `main`, or a branch with no slice, or
    with `--new-slice`, dalbo adds a slice in the backlog, named from the words, and the finding is about that: there's always a
    place. So the fact's link is never empty, and nobody has to find one.
  - **weight:** rides, unless `--blocks` ([P42](../../../../guide/practices.md)).
  - **who, when, its number, the repo:** dalbo's.

  To settle in its design: whether a slice for each stray finding fills the backlog with small ones, and if so whether one standing
  slice takes them instead.
