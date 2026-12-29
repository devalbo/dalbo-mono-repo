# slice-031h4: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from the plan and my messages 800 to 805, and not as it went.

## As it went

- **32 tests counted on a suite that may have every worker,** 19 unit and 13 integration, and were about other things. They're given a computer whose suites may, by one setting.
- **A test failed once that had nothing to do with it:** `checkProcess.test.ts`, "by SIGINT in static". It asked by its pid whether a program had ended, and macOS still answers for one that has, till it's cleared away: 36 times of 40, tried by hand. The stand-in writes a file now as the last thing it does.
- **2026-12-28, sent back at `783b5cdb` for three tests and a wording (cl-rp1/894).** The code was right.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                              | Who caught it, and when    | What it cost       | What would have prevented it                                                                                |
| --------------------------------------------------------------------------------------- | -------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Counted the changes a record is told of on the one in memory alone, and not on SQLite's | cl-rp1, by a planted fault | one more hand-over | a step, in `test-design.md`: what's asked of a port with two makings is asked of both, by one list of cases |
| Left a refusal's words to say less than the code had seen                               | cl-rp1, reading it         | the same hand-over | accepted: only a reader sees what words leave out                                                           |

## Checks run again

none that I kept

## Each new check, run on the right code first

not kept

## Once it's landed

- **Went well:** the test that failed once was looked into then and there, and the cause was the test's.
- **Didn't:** a new limit had to be let off in 32 tests that weren't about it.
- **Differently:** the step in `test-design.md`.

Done: 2026-12-29.
