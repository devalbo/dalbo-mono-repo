# slice-062b: cl-rv1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after its sign-off and before its landing, from the plan's record, the branch's commits and the messages of the time. No notes were kept as it went, so what isn't in those isn't here.

## As it went

- **2026-12-29, devalbo asked whether we knew what Evolu gives before we wrote tests around it.** We didn't: I read how Evolu writes after I'd written tests of a copy taken beside a writer. One of them proved nothing, and two repeated others. All three came out before the hand-off. The rules that came of it are in cl-rv1/999 and 1000.
- **Design 8 set Evolu's own export aside in half a line, "plain text",** and I had passed it in review. The trial, once devalbo asked for it, bore the design out, for another reason: an export put back by moving files doesn't open.
- **58 faults planted before the hand-off, 11 got past.** Nine have a test, one was a line that did nothing, and one changes nothing.
- **cl-vk7 planted 21 more, and 18 were caught.** The other three each have a test now. What mattered most, #1, came of a real count of rows: more than 32,766 in one rewrite was refused.

## Faults I found myself that no message has

none: they're in 992, 999 and 1005.

## My own mistakes

| What I did                                                                                      | Who caught it, and when                      | What it cost                                               | What would have prevented it                                                                                                                                    |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wrote tests around Evolu before I'd read what it does                                           | devalbo, by asking, while it was being built | three tests written and taken out                          | the rule it became: understand the library first, and name the line of ours that would break each new test                                                      |
| Passed "plain text" as the reason not to use Evolu's export, with no trial                      | me, once devalbo had asked (999)             | a trial late in the build, and the plan's reason put right | "What it rests on" saying what the library offers, with a trial behind each "no"                                                                                |
| Asked Evolu's store by ids all at once in the new rewrite, though `evoluLook.ts` asked in parts | cl-vk7, by trying 40,000 (855#1)             | one more round, while the join waited                      | a search for how the package already does a thing before writing it again; and trying a rewrite as large as the shared store, which has 39,977 rows of one kind |
| Left three conditions held by no test, after planting 58 faults of my own                       | cl-vk7, by planting faults (855#2 to #4)     | three tests, in the same round                             | planting for each condition added, from the diff, and not for the kinds of fault I'd thought of                                                                 |
| Wrote the first test of many rows over the wrong folder, and with a write that takes 15 seconds | me, on running it by itself                  | the test written again                                     | accepted: running a new test by itself first is what caught it                                                                                                  |
| Said in 1001 that two count lists had changed, when another one had                             | me, at the hand-off (1005)                   | a correction                                               | reading the diff before writing what's in it                                                                                                                    |

## Checks run again

not kept.

## Each new check, run on the right code first

none written: only tests. For each lot of faults planted, the case with no fault was run first, and passed.

## Once it's landed

It hasn't yet: its candidate's check is running as this is written.

- **Went well:** the shorter list of checks at a hand-off, and one whole check for the two slices joined, at the candidate.
- **Didn't:** what Evolu gives was looked at last, and it was the first thing to know.
- **Differently:** for a slice around a library, read its source and try it in the first hour, and write down what we'd lean on. For one that rewrites rows, try it at the shared store's size.

Done: 2026-12-29.
