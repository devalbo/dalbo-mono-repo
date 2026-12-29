# slices 023l, 047d and 070a: cl-ops1's notes

As they landed together, 2026-12-29 (UTC). My ideas, not decided.

- **The first open candidate, filled as slices were signed off** (devalbo, 14:12:02.008Z): the first of five to be looked at. Five joins, one whole check of 23 m 30 s.
- **What it found early:** slice-047d fitted `main`, and clashed with slice-023l, which was already in. So did slice-070a with the relay's mend. Each was mended on its own branch, by its builder, before the check.
- **What it cost:** the candidate was closed twice, the second time for my mistake below.

## My own mistakes

| What                                                                                               | What would have prevented it                                                | Its ending                                                              |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Two joins were made with `git merge --squash`, so git wouldn't have known their branches as landed | a command that makes the join, so its flags aren't typed: `dalbo candidate` | made again as attempt 2 before the whole check, about 2 minutes         |
| slice-062d was going to be started from slice-062's old branch, with the open candidate merged in  | cutting from `main` whenever the parent has landed                          | devalbo asked why not `main`; done so, and slice-059a does it by itself |
| What was run between the landings was entered in `landed-and-run.md` hours after                   | the entry written as the command ends                                       | entry 88, which says so                                                 |
