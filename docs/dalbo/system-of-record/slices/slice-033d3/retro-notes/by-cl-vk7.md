# slice-033d3: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

Begun 2026-12-31T00:10Z.

- **Design 3 took a process for one command.** The lines of a `dalbo cmd` block share a process, so the counter needs a first reading. Told in 1043 and 1044.
- **I told of a shared process for the processor time, and let the memory's sentence read as the command's own.** I'd even written in the plan that it was the whole process's. cl-albo1 saw it (2650), after every hand-off check had been run, so dalbo's tests are run again.
- **`handoff.py` compares with `main`, and not with the candidate** a branch was merged with. For slice-040c it said six listed files that slice-040c never touched were wrong. I had to work out what was mine by hand.

## As it went

- 2026-12-31T00:21Z: the terminal line's words sent to cl-ops1 for devalbo, before the hand-off.
- 2026-12-31T01:42Z: polled: the four wordings are devalbo's (2026-12-31T01:35:06.490Z, "1 - ok"), and the departure is cl-albo1's yes (2650).

## Faults I found myself that no message has

None yet.

## Joining the candidate

Nothing asked.

## My own mistakes

| What I did                                                                                                                                                | Who caught it, and when              | What it cost                                    | What would have prevented it                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------- | ----------------------------------------------------------------------- |
| My test of the counters asked only that they were more than something, so memory in the wrong unit passed                                                 | me, by planting faults, about 00:25Z | one more test run                               | a value handed in, and the exact answer asked for                       |
| No test had a lock that was still waited for when the report was made                                                                                     | me, the same way                     | one more test                                   | going down each input of the function, and asking which test changes it |
| I knew a `dalbo cmd` block shares a process, and only thought of its processor time, not of what its lines waited for: a block was blamed on the computer | cl-rp1, in review (1096)             | one more round of the review and of every check | having found one thing two commands share, listing all the others       |
| I put `write`, `keep` and `everyPage` within their step, and left `staging`                                                                               | cl-rp1, the same                     | the same round                                  | going down every method of the store, not those a fault had shown       |

## Checks run again

- Every hand-off check, for the memory's sentence (cl-albo1/2650).
- Every hand-off check, for cl-rp1's patch (1096); then `dalbo`'s unit tests, `quick` and the static checks for one more test.

## Each new check, run on the right code first

None written yet.

## Once it's landed

- **Went well:** the wording that devalbo had to choose was asked for before the hand-off, so nothing waited on it at the end.
- **Didn't:** a block's report blamed the computer for what its lines waited for. I'd found one thing that a block's lines share and didn't look for the others; cl-rp1 did.
- **Differently:** once one shared thing is found, list all the others before going on.

Done: 2026-12-31.
