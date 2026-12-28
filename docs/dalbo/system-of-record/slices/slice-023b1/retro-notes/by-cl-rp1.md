# slice-023b1: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed its design and its build, read its landing commands, and wrote the closeout. Written 2026-12-27, once it had landed.

## As it went

- **The design's two holes were found by asking how a count could rise with nothing failing:** a rule loosened, and a rule in neither place. Both are held by tests now.
- **The move in a commit of its own** made a diff of 73 files quick to read.
- **My review came two minutes after the land.** It was handed off at 16:25, and I had it at 16:38, with two designs beside it.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                   | Who caught it, and when | What it cost                                                        | What would have prevented it                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Said yes to a design that adds bfg's `switch` setting, without asking which rule the check holds already pulls the other way | cl-vk7, building it     | two `switch`es rewritten, and a question for devalbo after the land | at the design, trying a new setting beside the rules there are, on one `switch` of each shape |

## Checks run again

none: I ran nothing.

## Each new check, run on the right code first

none written by me.
