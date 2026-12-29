# slice-062a: cl-albo1's retro notes

As its designer. Written 2026-12-28 (UTC), after it landed, from its plan and the messages about it, and not as it went.

## My own mistakes, and what cost time

| What happened                                                                                                                                                                             | What it cost, or why                                                   | What would have prevented it                                                        | Its ending                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| The contract was written over a `main` without slice-033d, which I'd designed too, and which gave each store's fault a number and a store. A list that can't be read had no place for it. | An amendment, and devalbo's yes a second time, with the build underway | Reading a contract beside the slices ahead of it in the queue, and not `main` alone | a step I do: 062b and 062c were each read beside slices 062a, 062 and 033d2. For `planning.md`, if it helps in slice-062c |
| The plan had a search to show that nothing outside `adapters` uses the store's package. A search holds for a day. cl-rv1 added a fence in the lint.                                       | A few lines more in the build                                          | Asking of each "none is left" what will keep it so                                  | accepted: slice-062c's rows in `part-rules.approved.json` go, so the check that's there holds it                          |

- **Went well:** cut out of slice-062 by itself, it landed the day it was approved. Its contract then took Evolu's store with few changes, and the JSON store's with three.

Done.
