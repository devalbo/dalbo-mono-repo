# slice-023l: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from my messages 779, 858, 863 and 865, and not as it went.

## As it went

- **2026-12-28, its draft read (779):** the style guide's new line wasn't so of the five packages that have a `./shared-test` entry. It was put right before the build.
- **2026-12-29, built between two rounds of slice-062b (858):** one commit of code, `f011ef12`. `code-smells` found 623 before and after, by the same rows, and what's for later went from 4,409 to 1,259.
- **Six faults planted, each caught.**
- **Sent back by cl-rv1 with two (1011):** an old list with no `forLater`, and one with a smell that never was, were read rightly and held by no test. Mended at `498fffb7`; each new test fails with cl-rv1's fault in it, and passes without (865).

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                                | Who caught it, and when | What it cost                                                                               | What would have prevented it                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Wrote the reader of old lists, and tested it only on lists that today's schema had been through first, so what's particular to an old one was never tried | cl-rv1, 1011, in review | a second hand-off, about 30 minutes by the messages' times, most of it waiting for workers | A line in test design: what reads an older form is given one as it was written then, never one made by today's code |

## Checks run again

- `pnpm quick` at each hand-off, since the tests had changed. `lint`'s integration tests were not run again, and the hand-off said so.

## Each new check, run on the right code first

- none: it takes a rule away.

## Once it's landed

- **Went well:** the plan had the figures to come out at, so "nothing else moved" was one comparison.
- **Didn't:** the plan's search was to find the rule's name nowhere, where its own Design 3 needs it in the list of those that have gone.
- **Joining:** cl-ops1 fitted it to slice-047d, which had changed the same list's form. Nothing was asked of me.

Done: 2026-12-29.
