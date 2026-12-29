# slice-003a4: cl-albo1's retro notes

As its designer. Written 2026-12-29 (UTC), after it landed, from its plan's story and the messages about it, and not as it went.

## My own mistakes, and what cost time

| What happened                                                                                                                                                                             | What it cost, or why                                        | What would have prevented it                                                                     | Its ending                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Eleven versions, and devalbo's yes four times. Three of those changes came from outside the design: migrations held back, slice-045d landing first, and each check's own result asked for | Most of the design's cost, and each reader reading it again | Asking, before the first yes, whether a migration is wanted now. The other two couldn't be known | accepted: a design that needs a migration asks devalbo that first, which I do now |
| I put the setting in the shared `config.json`, where one older dalbo refuses the whole file. cl-ops1 and cl-vk7 each saw it                                                               | A version more                                              | Asking of each new field what a dalbo from before it does on reading it                          | a step I do, for anything in a file that worktrees share                          |
| `building.md`'s line, that a hand-off names its run, was mine and wasn't written till I read the landing page                                                                             | Nothing: it was in before the land                          | Writing the guide's words as the plan is approved, said as coming                                | a step I do: slice-063's line in the style guide was written so                   |

- **Went well:** a log on this computer in place of rows, devalbo's idea, took the migration out whole.

Done.
