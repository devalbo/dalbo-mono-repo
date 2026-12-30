# slice-062d: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I read its plan, and built it. **Begun 2026-12-29T18:47Z, once it was handed off:** what's before that is from my messages, commits and memory.

## Not as I expected or hoped

- **2026-12-29, building:** expected each store to keep every guarantee already, as the plan did; got SQLite's file made by two at once failing for one of them, 72 of 200 times. It's what the slice is for.
- **2026-12-29, planting faults:** expected the scenarios to catch what they name; got STORE-03 and 35 passing with a JSON store that gave a log as it first read it, and four more that let a fault by. Would have wanted each scenario seen to fail as its steps were written, and not all at the end.
- **2026-12-29T17:38Z, timing the suite:** expected the plan's "over a minute is too slow" to be a thing to meet; got a file split for it and a report to devalbo that it was over, and "we SHOULD NOT be setting timing expectations for how long test suites run from the outset!!!!". I'd read that plan and signed it with the line in.
- **2026-12-29T17:54Z, `pnpm quick`'s list of tests gone:** expected the tests I'd taken out, which is none; got 17, of which 15 have the same name under a `describe` that was split. Tracing them took a search by hand. Would have wanted it to pair those by their own title, and say "under another heading".
- **2026-12-29, `quick` on two scenarios:** expected nothing of a tag changed from `any` to `each`; got "weaker". As I read it, any change of setup is.
- **2026-12-29, the plan's Validation:** names `integration` in `vitest-preset`, which has none. Nobody of the three who read it saw that, I among them.
- **2026-12-29T19:06Z, `pnpm quick` on the mends:** expected a pass; got a crash before any test ran, with an empty string refused and no file named. I'd called a variable `it`, which is read as a test with no title. Would have wanted the file's name. It's listed as `(no title)` now.
- **2026-12-29T18:50Z, a trial in a throwaway copy:** expected my limit of 200 s to hold; got every scenario failing in 0 ms, as the most is 120 s. Read at a glance, that was the fault being caught.

## As it went

- **2026-12-29, the whole check before the hand-off:** it took 19 minutes, and cl-ops1 had the hand-off go before it (1426). It ended just before I'd written the message.
- **2026-12-29T18:37Z, cl-vk7's review:** read whole and two findings half an hour after the hand-off, with its trials still to run. Begun on at once, as it was sent in halves: that worked well.

## Faults I found myself that no message has

- none: they're in the plan's records.

## Joining the candidate

- **2026-12-29, `main` merged in:** one clash, in a list of exports, which cl-ops1 had named. It crossed with the sign-off, which came some minutes after for the head before, so there's one more read for cl-vk7. Would have been saved by asking for the merge before the review, or after the sign-off, and never beside it.

- **The merge plan, 2026-12-29:** the order suited it, first of the two. It said which list would clash, and it did. Merged once.

## My own mistakes

| What I did                                                                                                                   | Who caught it, and when           | What it cost                    | What would have prevented it                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Built STORE-16 so that it could pass having killed nothing partway, with STORE-01 and 20 beside it, which look for just that | cl-vk7, by reading, at the review | a fix and another round         | a step in the process: a planted fault for each step that says something was stopped, that stops nothing    |
| Wrote in the hand-off that STORE-16 holds the mend of two at once: it's STORE-05                                             | cl-rv1 (1058), then cl-vk7        | a line in each of two messages  | accepted: I named it from memory. Look the id up as it's written                                            |
| Said nothing in the plan of how likely STORE-05's one try is to catch the old fault, though I had the 72 of 200              | cl-vk7, at the review             | a line                          | the same step: for what's met by chance, the plan has how often                                             |
| Ran all 73 faults again by a filter that was empty                                                                           | me, some 200 s in                 | that run, and copies to restore | a tool: a runner of planted faults that refuses a filter that names none. Each of us writes their own today |

## Checks run again

None with nothing changed.

## Each new check, run on the right code first

Each of `test-tags`' new faults, and the test of who needs a store, passed on the right code first. How long each took: not kept.

## Once it's landed

- **Went well:** the one suite for every store found a real fault before it was handed off, SQLite's file made by two at once. The review came in halves, so the first two mends were under way while the rest was read.
- **Didn't:** I planted the faults at the end, and four scenarios that let one by had been written well before.
- **Differently:** plant a fault for each scenario as its steps are written, and merge `main` in before the review is asked for.

Done: 2026-12-29T21:34Z.

## The mend after it landed: `slice-062d.tries`, begun 2026-12-30T13:27Z

- **Not as I expected:** STORE-04 and STORE-36 were to do 11 tries at a landing and 31 in a daily, all in one test with its 60 s. By themselves they took up to 55 s at a landing, and in the daily of 2026-12-30 four of the seven ran out. I'd never run the suite as a daily before I handed it off: my checks were an ordinary one's, with one try. Would have wanted: **a slice that says what a daily does more of runs it as a daily once before the hand-off.** A step in the process, for `building.md`.
- **What a try costs, measured:** some 0.5 s to start two dalbos, 0.9 s on average for their ten writes each, and up to 1.7 s on three stores; making the store and looking at it, hardly anything.
- **`zod` isn't there for `store-tests`:** I wrote a brand of its own for a try, then found that the package has one for a count.
- **2026-12-30T13:48Z, a poll in the middle of the hand-off:** only the last two planted runs were still going, so nothing was lost by it.
- **What more tries are for, seen:** a store that decides by an old reading once in a hundred writes got by the first try on five of the seven stores, and was caught on six by a daily's 31. On SQLite alone it got by all 31: its two writers seldom meet.
- **2026-12-30T14:10Z, cl-rv1's review:** my test counted a row by its id's letter, and never read its store or title. I'd planted faults in the stores and none in the table I'd written. Would have wanted: a table written by hand has a wrong row planted in it too.
- **Two commits made before every quick judge had run,** one refused by the lint's counts and one by the lint: some minutes, and two commits more. My own mistake, and one I've made before.
