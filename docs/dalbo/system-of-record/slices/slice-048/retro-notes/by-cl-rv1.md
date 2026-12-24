# slice-048: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built its steps 2 to 4. cl-ops1 wrote its scenarios and put the two together. Written after it landed, from the commits and my messages.

## As it went

- **2026-12-24, built in one go:** `main` was merged in at 17:54 UTC and the steps were committed at 18:09, 15 minutes with the checks between. The contract was settled before, by four readers, and nothing in it had to change.
- **The port was tried on this repo's own commits before any scenario was there:** slice-043's eight files, and none for a pair that merges, as the plan says.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                                              | Who caught it, and when                 | What it cost                                                     | What would have prevented it                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Handed it off having run the unit tests and the static checks alone. `view.feature`'s ROAD-06, which holds what `dalbo view` prints, would have failed on my own commit | the first candidate's check, 18:23 UTC  | a candidate                                                      | running the feature file of the command it adds to; cl-ops1/693 asks it of each new view now                        |
| The same, of `commandsRecorded.test.ts`, which runs every command and holds that none asks git: a view that asks git needs a line of its own there                      | the second candidate's check, 18:29 UTC | another candidate                                                | a new one: `pnpm quick` runs that test when a command is added; else the integration run whole, before the hand-off |
| Said in the hand-off which checks had run, and not which hadn't                                                                                                         | nobody; seen as I wrote this            | cl-ops1 had no word that the integration tests were still to run | a line in the hand-off for what wasn't run                                                                          |

## Checks run again

None with nothing changed.

## Each new check, run on the right code first

none written, but its unit tests: not kept.

## Once it's landed

- **Went well:** the contract was settled first, so the build was short; and the scenarios, written by another, gave better words than mine for the refusal.
- **Didn't:** two candidates went on tests that were there already and that I could have run.
- **Differently:** a new command's hand-off has its group's feature file and `commandsRecorded.test.ts` run, and says what wasn't. slices 046b and 046c have had both.

Done: 2026-12-24.
