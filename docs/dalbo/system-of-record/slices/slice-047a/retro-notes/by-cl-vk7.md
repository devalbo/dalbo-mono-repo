# slice-047a: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-27 (UTC), after it landed, from the commits, my messages and my session's times, not as it went.

## As it went

- **How long did the rule to plant what switches a check off take, and would I have found the six without it?** (cl-rp1/679 asks.) **A few minutes, and one more whole check. No, I don't think so.**
  - The rule was agreed at about 23:30 UTC on 2026-12-26, with the build nearly done. My second script, nine faults of the rule's two kinds, first ran at about 23:59, and the mends were committed at 00:00 (`03e69b5c`). How long I took to think of the nine wasn't kept.
  - Six of the nine got by. The mends needed `pnpm check` again: 9 m 28 s.
  - My first 21 faults were each in what the check says or does, and all came from the plan. None asked what would stop the check from running, or how else its files could be written. A reviewer might have asked; I hadn't.
- **2026-12-26, the `moon` on the PATH only starts the real one:** a stop sent to it left the real one running, and a stand-in in a test couldn't show that. Trying the real one early did.
- **2026-12-26, slice-047f landed while this was built:** its lister and its record had to take their kinds from the one list, in the merge.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                         | Who caught it, and when                 | What it cost                          | What would have prevented it                                                              |
| ---------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- |
| Planted two faults on the wrong row of the list, by a pattern that matched another | me, reading what the script had changed | the two planted again, a minute or so | no feature: a script that stops where its words are found other than once, as mine do now |
| Ran the whole check before planting the rule's two kinds                           | me, when six got by                     | the second whole check, 9 m 28 s      | the rule itself, which says before the hand-off: plant first, then the whole check        |

## Checks run again

`pnpm check`, twice in all: 15 m 34 s at `d0622ec1` and 9 m 28 s at `f4304c03`. The second was for the mends, not a flake.

## Each new check, run on the right code first

It passed on the right code before any fault was planted. How long that run took wasn't kept.

## Once it's landed

- **Went well:** one list, so slice-047b can take its two stages from it.
- **Didn't:** the faults that mattered most were planted last.
- **Differently:** the rule's two kinds go in with the first lot, before any whole check.

Done: 2026-12-27.
