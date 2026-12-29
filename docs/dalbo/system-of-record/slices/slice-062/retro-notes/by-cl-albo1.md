# slice-062: cl-albo1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

As its designer. Written 2026-12-29 (UTC), after it landed, from its plan's story, what it says went differently, and the messages about it, and not as it went.

## As it went

- **2026-12-28, eight versions in a day.** The third is where devalbo asked why the version is read at all, and the way of reading went, in place of its mend. The sixth and seventh moved SQLite's code behind an interface, at devalbo's word, and the eighth made that move a slice of its own.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                     | Who caught it, and when                      | What it cost                                                        | What would have prevented it                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Two versions mended how the list is read, before asking whether it had to be                                                   | devalbo, by asking why                       | two versions, and their readers' time                               | asking first what the thing that fails is for. `planning.md`'s design section could say it: a question for the retro |
| The third version had a `facts migrate` stopped partway go on as if it were done, its old rows lost                            | cl-vk7 (697) and cl-rv1 (826), reading it    | a version                                                           | the test with two callers at once, and one stopped, which every such design has now by devalbo's word                |
| Design 2 opened the store to ask its list, and said nothing of a `-wal` beside it: a refused command took it away as it closed | the builder, by the whole check (cl-rv1/975) | a mend, and one more test, which lands with slice-062b (cl-vk7/841) | "What it rests on", with SQLite's own page on what closing does. The plan had that table only once it was approved   |

## Checks run again

none: I ran none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the four who read it found what would have lost rows while it was still words.
- **Didn't:** it grew to a move, a mend and a way to finish a stopped `facts migrate`, and only the move was taken out.
- **Differently:** the finishing of a stopped run would be a slice by itself.

Done: 2026-12-29.
