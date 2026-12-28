# slice-064a: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I read its design, wrote its tests apart from the build, and looked at its mends. Written 2026-12-28 (UTC), the day it landed, from my messages 851 to 915.

## As it went

- **Tests written from the contract alone found four ways an `await` was moved wrongly,** which 208 tests of the builder's, with every line covered, hadn't (898). Three of the four would have changed what a program does with nothing to show it.
- **The design took three readings,** and each found something that would have changed what the code does. It's a program that edits code, so that was the place to find it.
- **What cost time:** the contract said "a field that's read" and not whether a spread reads one, so that find had to go to cl-albo1.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                         | Who caught it, and when | What it cost                             | What would have prevented it                                                                     |
| ---------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Missed that a parameter given a new value can be moved past, until the second look | me (913)                | it rides, for before bfg's code is swept | listing every way a name can change, `let`, `var`, parameter and field, before writing the cases |

## Checks run again

None. cl-vk7's whole check had my 89 tests, and I didn't run them again.

## Each new check, run on the right code first

My tests were written before I'd seen the program, so their first run was on the joined halves: 81 passed, and the 8 that failed were the program's faults.

## Once it's landed

- **Differently:** a contract for a program that changes code lists each kind of thing it passes over, and says of each whether it may.

Done: 2026-12-28.
