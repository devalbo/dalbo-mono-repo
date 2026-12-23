# slice-003b: hand-off and review at an exact head: slice handoff, slice review, finding

Branch `slice-003b-handoff-review`. Decided by devalbo.

Affects: `packages/dalbo`: `slice handoff`, `slice review`, `finding`, `findings`; the catalog, merging.md, building.md, reviews.md and the README

**State: drafted 2026-12-23, not approved yet.** Its [notes](notes.md) hold what was asked and seen before.

## Why this slice

A hand-off is a message with a hash in it. Whether that head is still the branch's, was checked, is behind its target, or has moved past what was signed off is looked up by hand by whoever writes it, and again by each who reads it. slice-012c, 012f and 013a each had a head move under its readers.

## Interview

| When       | Asked                              | Answered, in their words                                                                                  | Leads to  |
| ---------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------- | --------- |
| 2026-12-13 | How is a sign-off recorded?        | "the message alerting them the work is ready should be the same as the attestation"                       | Design 1  |
| 2026-12-13 | Does the verifier sign twice?      | "keep both because work might be done in reconciliation that should be checked for alignment by verifier" | Design 2  |
| 2026-12-13 | The reconciler's merge             | "Check it at the hand-off (Recommended)"                                                                  | Design 3  |
| 2026-12-13 | Parking a finding                  | "close to effortless"                                                                                     | Design 6  |
| 2026-12-23 | A message's entry and a command    | "One record, two ways (Recommended)"                                                                      | Design 1  |
| 2026-12-23 | A finding that belongs to no slice | "On an unplaced list (Recommended)"                                                                       | Design 6  |
| 2026-12-23 | What they're called                | "All under slice (Recommended)"                                                                           | the names |

## Goal

```text
$ pnpm dalbo slice handoff slice-040 joined --to cl-ops1 --author cl-ops1
dalbo: slice-040 handed off at dcd25f98…, signed off there by cl-rv1, main at 8c3e3b2b in it
$ pnpm dalbo slice review slice-040 --file review.md --author cl-rp1
dalbo: slice-040 reviewed at dcd25f98…: 2 findings, 1 blocks
$ pnpm dalbo finding "the relay's port isn't in the README" --author cl-vk7
dalbo: cl-vk7/330#1 noted, not placed yet
```

## Done when

- [ ] `slice handoff` works out the head, the branch and what's merged in from git, and refuses: anything uncommitted; a head that no longer has the one signed off in its history; a branch behind its target, unless `--behind-because` says why; `joined` at a head with no passing `checked`, unless `--unchecked-because` does. A `build` or `checks` shows what was `tried`, and is never refused for it.
- [ ] A head that's moved past its sign-off says what came between: merges of its parent or `main` that git makes again the same, by name; and anything else, which means it's signed again.
- [ ] `slice handoff --take-back` ends a hand-off, so nobody reads a head that's moving.
- [ ] `slice review` is given for a hand-off that still stands, and refuses one taken back or replaced. One with a finding that blocks writes no sign-off.
- [ ] The same acts given as entries in a message write the same rows.
- [ ] `finding` needs only the words. `findings` lists what's not settled, those not placed first; placing one gives it a slice or a backlog item, and its reason.
- [ ] The docs, in the same commits.

## Design and contracts

1. **One record, two ways to write it,** as slice-002c's Design 1: `slice handoff` writes slice-035's `hand-off`, `slice review` its findings, and its `sign-off` where none of them blocks, or one that waits, `once` they're fixed (cl-rp1/285#11), each sending the message with it. **`workDone`, `workAccepted`, `mergeRequested`, `mergeReviewAsked` and `mergeReviewed` go:** never written, none in the store. Being asked for a review is a message that asks.
2. **It's for every hand-off of work in git:** `build`, `checks`, `joined`. So there's no `slice attest`: a builder's done is `handed off` its build, and the verifier signs twice, by handing off the checks and then signing off what's joined.
3. **What came between is worked out, not claimed.** From the head signed off to the head handed off, each of git's first-parent commits is a clean merge of the parent or `main`, or something new. All clean merges: the sign-off **carries**, and the hand-off names both heads. Anything new, and it's signed again.
   - **A merge is clean only when git, making it again, gets the same tree** (cl-rp1/285#6). Of this repo's 334 merges, 15 had conflicts somebody settled, and 9 merged cleanly and yet differ: they held changes of their own.
   - **A document changed since is let by only where no check reads it,** by moon's own list of each check's inputs, never by its folder (cl-rp1/285#7): `docs/dalbo/features/` is the scenarios themselves.
4. **A hand-off stands till it's taken back or another replaces it.** Whether the branch has moved since is read from git each time it's shown.
5. **What only a person knows is asked for once:** the risk, and what's left undone. The rest of merging.md's hand-off, its commit, tree, files changed and target, is read from git.
6. **A finding from anywhere:** `finding "<what>"`. Its slice is the branch's it's run on, or `--about`'s; with neither, it has none and is **not placed**. It rides unless `--blocks`, and its reason is asked only when it's placed, which is an answer to it, `placed: <slice or item>` (slice-035). No slice is made for it. **A hole in the tests is a finding with the reason `check`:** no `hole` command.
7. **A blocking finding still open is listed at a hand-off, and doesn't stop it,** as at a landing (ask 51).
8. **Not here:** running the checks (slice-003a4); the candidate and the land, with their rows (slice-003c); who must review what (slice-002d, and the net's guards).
9. **git through dalbo's own port,** read only, so no test runs git.

## Implementation steps

1. What came between two heads, and whether a sign-off carries: pure, over a list of commits.
2. `slice handoff` and `--take-back`; `slice review`; `finding` and `findings`; each from its catalog entry.
3. The docs, the timings, the hand-off.

## Validation

`pnpm check`, whole: coverage 100% from the unit tests; each command's scenarios in its `.feature`.

## Timings

`DALBO_TIMINGS=1`: each command here, and `slices` before and after, on a copy of the shared store.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** interviewed and drafted by cl-albo1, from its notes of 2026-12-12 and 13.
- **2026-12-23:** cl-rp1's review (msg 285), four on this one, all taken: a merge is made again to know it's clean, and `docs/` isn't let by as a folder.
- **Next:** cl-rp1's second read, with slice-002c's; then its contract, with slice-035's; then devalbo's approval. Built after slice-002c.
