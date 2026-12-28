# slice-064a: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I read its design and built it. Written 2026-12-28 (UTC), after it landed, from my messages, and not as it went.

## As it went

- **2026-12-28, what the design's reading asked for paid off:** a run that says each name it chose, before anything is written.
- **2026-12-28, bfg's tests were written again and not brought over,** since theirs broke our rules in nearly every line. That was found in the build, and asked of devalbo then. The plan could have said it: one of bfg's files, put through our lint, shows it in a minute.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                           | Who caught it, and when                     | What it cost                                | What would have prevented it                                                                                              |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| A parameter given a new value was taken for one that never changes: I asked only how it was declared | cl-rv1 (913), after the head was signed off | it's on `main`, and waits for slice-057g    | no feature: a list, before the code, of every way a thing can be so, and a case for each. "Changes" has more than one way |
| Left that and two nits to slice-057g                                                                 | devalbo's rule, the same day                | three small faults in a tool others may run | the rule, now said                                                                                                        |

## Checks run again

Not kept.

## Each new check, run on the right code first

None of its own: the clean-ups' cases, each with what comes out. Not timed.

## Once it's landed

- **Went well:** a place it can't be sure of is left, and still counted by the lint.
- **Didn't:** the signed head was known to be wrong in one place, and landed so.
- **Differently:** a tool that edits code is tried on the whole repo, its diff read, before the hand-off.

Done: 2026-12-28.
