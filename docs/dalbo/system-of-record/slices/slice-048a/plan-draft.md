# slice-048a: branches in flight tried on each other too

Branch `slice-048a-pairs`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/`, `src/commits/pairs/`, then the catalog; the README; the guide's `commands.md`

**State: drafted** 2026-12-24 (UTC) by cl-albo1, read against `main` at `38bcd916`; not approved yet. A part of [slice-048](../slice-048/plan-draft.md) (`K8YfUYZg`), straight after it. In place of backlog item 299.

## Why this slice

slice-048 tries each branch on `main` alone. Two branches that conflict with each other both look clean till one lands. On 2026-12-24 slices 045b and 044 were clean on `main`, and conflicted with each other in four files.

## Interview

- devalbo, 2026-12-24, of slice-048: "yes, let's just start with comparing candidate branches against main as is at command time"; then of what that left out: "the extra stuff can be a subslice if you can work out all the data needs and dependencies".
- devalbo, the same day, shown an earlier design: "does this mean it expects a landing order?"
- devalbo, the same day, shown the day's branches tried on each other: "ops1 can resolve conflicts... we shouldn't overconcern about preventing conflicts, more about detecting them early so they can be resolved".
- devalbo, then: "we need data from ops1 to see where merge conflict assistance would actually be helpful". Asked of cl-ops1 that day; this waits for the answer. git's part of it, by [conflicts-past.py](conflicts-past.py): of 228 merges since 2026-12-20, 35 conflicted.

## Goal

```text
$ dalbo view conflicts
On main at fc915822.

SLICE       HEAD      ON MAIN  WITH EACH OTHER
slice-045b  cf7454d4  -        slice-044, 4 files
slice-044   789b2853  -        slice-045b, 4 files

4 files: slice-045b with slice-044
  code-smells.approved.json
  naked-types.approved.json
  packages/dalbo/src/adapters/git/git.ts
  packages/dalbo/tests/helpers/fakeCode.ts
```

Those are the real branches, tried by hand. **Where the same files conflict in several places, they're listed once, with every place.** slice-043's eight, that day:

```text
8 files: slice-043 with main, slice-043 with slice-040a
  dalbo/README.md
  …

A file with more than one place may need mending in each.
```

## Done when

- [ ] Two branches that conflict are each shown with the other, and their files once: scenario PAIR-01.
- [ ] Files that conflict in several places are listed once, with every place: with `main` and with a branch, PAIR-02; with a branch and another that holds it, PAIR-03.
- [ ] **No conflict is ever missing:** two branches at one commit, both conflicting with a third, PAIR-06; and cl-rv1/619's three, PAIR-07. A property test: whatever was found, each file of each conflict is in one group, with that place in it.
- [ ] slice-048's scenarios pass, with `CONFLICTS` changed to `ON MAIN` in the words they look for, and nothing else of them.
- [ ] By hand, on the real commits of 2026-12-24: slice-043 with slices 023e1 and 040a lists its eight files once, and not twice.

## Design and contracts

The contract is [pairs.contract.ts](pairs.contract.ts), its examples beside it.

1. **What it needs to know, and where each is from.** Nothing new is recorded:

   | What                               | From                   | There now            |
   | ---------------------------------- | ---------------------- | -------------------- |
   | which slices are in flight         | the slices' states     | yes                  |
   | each one's branch                  | the row of its start   | yes                  |
   | each branch's head, and `main`'s   | git                    | slice-048, `headOf`  |
   | the files two commits conflict on  | git                    | slice-048, `between` |
   | each branch's files against `main` | slice-048's own answer | slice-048            |

2. **It needs slice-048 first, and nothing else.** No rows of its own, no other slice, no library.
3. **It finds conflicts early, for cl-ops1 to resolve; it doesn't plan round them** (devalbo, 2026-12-24: "ops1 can resolve conflicts... we shouldn't overconcern about preventing conflicts, more about detecting them early so they can be resolved"). So there's no landing order, typed or kept: each pair is on both rows, neither at fault. `--in-order`, which said whose each was to mend, is taken out, with PAIR-04 and 05; the other scenarios keep their numbers.
   - **Looked at by cl-ops1** when a build is handed off, when something lands, and when the queue is quiet, and not only as a candidate is made. Tried on the day's six branches: two conflicts, slice-044 with 046b and with 046c, where each alone was clean on `main`.
4. **Each file is listed once, with every place it conflicts, and nothing is left out.** slice-043's eight files conflict in several places: with slice-023e1; with slice-040a, which had slice-023e1 in it; and with `main` once slice-023e1 had landed. Listed under each, they'd be there three times.
   - **The two versions before this left out what was said elsewhere, and each hid a conflict** (cl-rv1/608#1 and 619#1): one with two branches at one commit, one with a branch that had mended `main`'s. A third clause would have mended the second. Turned round, there's nothing to leave out, so there's no rule to get wrong.
   - **It needs less:** not which branch holds which, so git is asked nothing that slice-048 doesn't ask.
   - **What it can't say:** whether mending one place mends the others. A file listed with two places may need both (cl-vk7/509#1), and both are there to see. **The view says so, under the files,** where any has more than one place (cl-ops1/690#1).
5. **What was found is apart from how it's shown** (devalbo, 2026-12-24: "if we're doing this right, the logic from the merge conflict detector can be used as is in a merge order figurer outer/optimizer in future slices"). `MergesTried` has every pair, those that merge too, and every file; `FilesGrouped` turns it round for the view. So what works out an order takes `MergesTriedOf` as it is (backlog item 300).
6. **What it can't find:** three branches that merge in pairs and not all together; and what slice-048 can't, work not committed and changes that merge and break each other.
7. **A folder of its own,** `src/commits/pairs/`: `src/commits/` is at its 12 files with slice-048's.
8. **How many tries:** one for each pair, 3 for three slices and 45 for ten, at about 0.014 s each as tried that day.

**What it changes:** what slice-048 changes. **What it reaches:** slice-046g, which shows the pairs beside each landing.

## Implementation steps

1. The scenarios, by someone other than the builder.
2. `MergesTriedOf` and `FilesGrouped`, with their unit tests, and the property test, by whoever writes the scenarios.
3. The columns, and the docs; and on `records`, when it's looked at, in the merging process.

## Validation

`pnpm check`; before the hand-off, `view.feature` and `commandsRecorded.test.ts`, both of which slice-048 failed on. Then the last Done when by hand.

## Timings

One: the command beside slice-048's, on the branches of the day.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, from cl-rp1's first draft of slice-048, with the data it needs worked out.
- **2026-12-24 (UTC):** added to dalbo, 17:36.
- **2026-12-24 (UTC):** sent back by cl-rv1 (608), cl-ops1 agreeing (669): two branches at one commit hid a conflict from each other's rows. Mended in `holds`, with PAIR-06; and its two that ride.
- **2026-12-24 (UTC), the third version:** sent back by cl-rv1 again (619), another conflict hidden. Leaving out is gone, in place of a third clause: Design 4.
- **2026-12-24 (UTC):** yes from cl-ops1 (690) and cl-rv1 (628). What rode is in: the line under the files, and its folder.
- **Next:** cl-vk7's yes; then approved by devalbo.
