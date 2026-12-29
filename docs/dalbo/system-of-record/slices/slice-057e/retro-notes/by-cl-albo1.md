# slice-057e: cl-albo1's retro notes

As its designer. Written 2026-12-28 (UTC), after it landed, from its plan and the messages about it, and not as it went.

## My own mistakes, and what cost time

| What happened                                                                                                                                            | What it cost, or why                                        | What would have prevented it                                                 | Its ending                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Design 1 had the source and the tests in separate commits, always. Two commits couldn't be: a file that moves takes its imports with it, tests' and all. | Two exceptions for cl-rp1 to explain                        | Saying it as the guide does: a name or a path that both follow is one commit | accepted: `test-design.md` has it already, and I wrote the plan from memory                                       |
| I planned slice-062d over the shared cases while this was moving them.                                                                                   | A check of every file the plan names, and nothing was wrong | Seeing what's being built in a package before a design names its files       | a tool: `dalbo view conflicts` sees branches and not designs, as in slice-057d's notes; till it does, a step I do |

- **Went well:** faults were planted before the hand-off, as slice-057d taught, and the four gaps were found by the builder and not in the review.

Done.
