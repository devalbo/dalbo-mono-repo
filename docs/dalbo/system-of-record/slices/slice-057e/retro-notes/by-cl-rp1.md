# slice-057e: cl-rp1's notes

I built it. Written 2026-12-28 (UTC), after it landed, from its plan and commits, and not as it went.

- **What went well:** faults were planted before the hand-off, as slice-057d had taught: 48, of which four got by, and each has a test now. And the old code and the new were asked the same 10,825 things, so "a fact is what it was" didn't rest on the tests alone.
- **What cost time:** the first whole check failed on two finds of my own, a folder with an entry too many and two helpers given a brand's name.
- **What the plan didn't foresee:** `same-tests.mjs` can't compare shared cases, whose bodies are what changed. The list of every test before and after stood in for it, for the third slice.
- **How long each part took:** by the commits, 16 minutes for the source and 19 for the tests. What the four gaps took wasn't kept.

## My own mistakes

| What                                                                      | What would have prevented it                            | Its ending                                                                        |
| ------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| I began the whole check with only some of the static checks run           | all of them first                                       | a tool that's there: `dailies/static-checks.sh`, which I've run first since       |
| One commit has source and tests together, where the plan keeps them apart | unit tests with coverage run before the source's commit | accepted: it's said in the plan, and its reviewer had both in one list of changes |
