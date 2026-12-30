# slice-041: cl-albo1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. **Written after it landed, from what I remember and my messages, and not as it went.**

## Not as I expected or hoped

- **Two parts under one id:** I expected a slice whose first part lands by itself to be easy to say. Got a state that would have been half true, `landed-on-main` with a part to go, so slice-041a was added at the end (cl-ops1/1442). Would have wanted the second part a subslice from the day it was split.

## As it went

- **The contract followed the build in places,** and was written again as built, `letBy.contract.ts`, before the landing.

## Faults I found myself that no message has

none

## Joining the candidate

**The merge plan, from the design's side:** slice-049's fourth draft was written against the open candidate, with slices 062d and 041 on their way in, by `contract-check --on <branch>`. It landed as it was, so nothing was read twice. That saved waiting for the landing.

## My own mistakes

| What I did                                                                                                            | What would have prevented it                                                              |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| guide pages said "in use when it lands", seven times over three slices, and somebody had to remember to take each out | a new one: what's written for a landing is listed in one place, for the landing to act on |
