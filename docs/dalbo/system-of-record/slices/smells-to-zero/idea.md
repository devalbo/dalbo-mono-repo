# Every kind of smell down to none, a slice each

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: 2026-12-27 (UTC), the slices added, slices 051 to 057, with no owner; what done means is a draft. From backlog item 329. All of it before slice-049.

## In devalbo's words, 2026-12-27

- "we should spin up slices for the different kinds of smells we're getting down to 0... when we have a chunk of time, a calnker should spin up a subslice to knock the count down a bit"
- "and yes, these slices should be complete before we do the bigger breakdown"
- "i think the import cleanup should maybe be the first slice worked on, once we've got the ratcheting checks/fails in place"
- "we need to turn item 329 into slices... i'd like to transfer 38d to one of them"
- "now that we ratchet down smells, etc, rp1 can do those chunks piecemeal while waiting for stuff to review": so cl-rp1 builds them between reviews, and somebody else reads each.
- "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior" (2026-12-27): so a clearing starts from the last one that's signed off and not landed, and one candidate may carry several. Each keeps its own review, and one that's ready isn't held for the next.

- "i'm wondering if it's better to clean up a whole section entirely, or do a single type of cleaning across the repo type by type?", then "yes" to both (2026-12-27): **what a script can do goes by type, over the whole repo at once; what has to be read goes by section, everything in it.** slice-051 is the first of the one, slices 055c, 055d and 055e the first of the other. Slices 052 to 057 say what clean is, and hold what a script does everywhere.

## The slices

Counted on `main` at `770e7a53`, by the approved lists; the design rules' at `8fdbdea6`, by `pnpm lint-dailies`.

| Order | The slice                                             | What it clears                                                                                            | Today                | Its first part                                                                                                                                                                                    |
| ----- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | **slice-051**, imports by their package's name        | `parent-import`, `deep-import`, `folder-reach`, `subfolder-import`                                        | 5,235                | one change, by a script: [imports.idea.md](imports.idea.md)                                                                                                                                       |
| 2     | **slice-052**, no plain strings or numbers as types   | `naked-types.approved.json`                                                                               | 1,995 in 395 files   | **slice-038d,** which keeps its id: the secrets code, 18 files and 90 plain types, its plan approved, its smells too (ask 112). dalbo has it under slice-038 till a slice can be moved (item 330) |
| 3     | **slice-053**, no loose types                         | `unknown`, `as-const`, `loose-shape`, `hand-narrowing`, `untyped-argument`, `satisfies`, `ts-suppression` | 1,300                | to be chosen                                                                                                                                                                                      |
| 4     | **slice-054**, nothing changes that needn't           | `let`, `mutable`; and slice-040a's readonly rule, 31 sections and 12 of collections                       | 388, and 43 sections | to be chosen                                                                                                                                                                                      |
| 5     | **slice-055**, every test laid out in its three parts | `no-aaa`                                                                                                  | 2,160                | **slice-055a,** the 110 tests of `packages/limits`                                                                                                                                                |
| 6     | **slice-056**, the few of each other kind             | `near-function-cap`, `stray-re-export`, `near-file-cap`, `default-export`                                 | 57                   | all of it, as one                                                                                                                                                                                 |
| 7     | **slice-057**, what oxlint's design rules flag        | `lint-counts.approved.json`, once slice-023b1 has made it                                                 | 11,983 by 96 rules   | the rules with ten finds or fewer, 42 rules and 150 finds (D4)                                                                                                                                    |

**Two stay where they are,** each a slice already: unused code, slice-023c1; long tests that say no progress, slice-023i.

**slice-038 is then its checks alone,** and those are on `main`.

## Definition of done, a draft, for each but the imports, which has its own

1. **What can somebody do then that they can't now?** Read any file and not meet this kind of thing; and a new one fails `pnpm check` with no list to look in.
2. **How would we see that it's so?** Its count is at none on `main`, and its list has no row but those devalbo has said stay, each with why.
3. **Nothing dalbo does has changed:** the same tests pass, and no expected value in one is changed.
4. **How a clearing goes:** a subslice takes one area of the code. The way of clearing the kind is designed and approved once, in the slice; a subslice needs neither. One who isn't its builder reads it.
5. **It gives way to slices being built,** and takes no file one of them is changing.
6. **What isn't part of it?** A rule or a cap loosened to lower a count, and any other tidying of those files.
