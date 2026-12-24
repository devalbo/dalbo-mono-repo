# slice-038b: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I built it. Written after it landed, from its plan, the messages, git's times and my estimates.

## As it went

- **2026-12-24, fingerprints asked for and withdrawn:** devalbo, shown the list, wanted an edited file to come down to none. I took that for a check to build, and proposed one to all four at 00:28:50 UTC (cl-vk7/404 to 407): a hash of each listed file beside its count. At 00:30:20 it was taken back (410 to 413), devalbo having said not to enforce it. It cost eight messages and two commits of words in the plan, and nothing was built. **One question to devalbo first, "a check, or a rule we hold to?", would have saved the first four.**
- **2026-12-23 and 24, the list made twice:** 2,992 in 605 of 917 files at first, then 2,995 in 605 of 925 once slice-031c was merged in: three rows moved with their files, and one went from 22 to 25. The list itself is a script's run, its time not kept. What it cost was the whole check run again for that merge, 12 m 20 s, which any merge of code would have cost.
- **A list of every file goes stale at each land.** It was right to make it last. Had it been approved by devalbo at the first count, they'd have been asked twice.
- **2026-12-24, its first catch that wasn't a type:** merged into slice-031g, it refused a comment that turned a lint rule off in a test, `quickRule.test.ts`, which its own lint and reviews hadn't.
- **2026-12-24, what clearing takes:** slice-038c's 20 files, 61 naked types in one package, took two to three minutes, and reached one more listed file and four that weren't. slice-031g's 172 were 43 in listed files and 129 in new ones, which a count from the list alone doesn't see.

## Faults I found myself that no message has

None.

## Checks run again

None with nothing changed. `pnpm check:all` was run twice, at two heads: 10 m 45 s at a load of 5, and 12 m 20 s at a load of 29 as it began, up to 329.

## Each new check, run on the right code first

`naked-types` passed on the code as it is with the list made for it, 0.4 s alone. Then one planted in every package's `src/` and tests, and at the root, was named each time.

## Once it's landed

- **Went well:** the list last, by a script; and devalbo shown the real numbers, which is what brought out the rule they wanted.
- **Didn't:** a design sent to four before devalbo was asked whether they wanted a check at all.
- **Differently:** a new rule of devalbo's is first asked of them as "held by a check, or by us?", and only then designed.

Done: 2026-12-24.
