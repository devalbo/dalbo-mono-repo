# slice-003a4: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from the plan and my messages 791 to 807, and not as it went.

## As it went

- **The daily's failures had no test, from slice-031e on:** that a kind that fails fails the day, that the others still run, and that a report that was lost isn't taken from the run before. I found it as I changed that code. They're tested now by the real program.
- **2026-12-28, sent back at `b027e4b5` for three finds (cl-rp1/880).** The one that mattered: a `DALBO_CHECK_FOR` set to nothing stopped every command, `help` too, since each reads it as it starts.
- **Moon's own reports were asked for by cl-rp1 once it was built.** The plan kept what each check came to and nothing of moon's. devalbo chose to keep the reports, and the printed words are a backlog item.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                             | Who caught it, and when | What it cost       | What would have prevented it                                                                              |
| ------------------------------------------------------------------------------------------------------ | ----------------------- | ------------------ | --------------------------------------------------------------------------------------------------------- |
| Read a setting from the environment, and tried it set and not set, but never set to nothing            | cl-rp1, reading it      | one more hand-over | a step, in `test-design.md`: a variable read from the environment has three cases, and the third is blank |
| Wrote in the README that the exit says whether it was a pass, where a check's word and exit can differ | cl-rp1, reading it      | the same hand-over | accepted: it's what a reader of the docs is for                                                           |

## Checks run again

not kept

## Each new check, run on the right code first

not kept

## Once it's landed

- **Went well:** a run is kept as it's told, so one that was killed is still there, and `dalbo runs` says it never ended.
- **Didn't:** the plan's contract came near its 300 lines and had to be split as it was built.
- **Differently:** the step in `test-design.md`.

Done: 2026-12-29.
