# slice-047b: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I ran its plan's Validation on the real moon, planted faults, and tried the mend. Written 2026-12-27, the day it landed, from my messages 720 and 729 and the trial scripts.

## As it went

- **Running it for real found what the cases hadn't,** though not by the runs the plan named: those all did as it says. It was a fault planted beside them, the look for a stop taken out, that no case noticed.
- **I said the code was right, and it wasn't.** I'd tried a stop between the stages, and it seemed to be heard. cl-vk7, writing the case I asked for, found that it wasn't.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                                             | Who caught it, and when                                       | What it cost                                                         | What would have prevented it                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Put a 50 ms wait after the stop in my trial, so that it would be heard. That wait was the very thing the code lacked, and I wrote "the code is right as it is" (720#1) | cl-vk7, on 2026-12-27, writing the case                       | the mend came with the merge, in place of at the review; little time | asking of each thing a trial adds whether the real thing has it too, and saying it in the message. I hadn't said it had one |
| Counted moon's starts by what moon itself wrote, which one ended at once never writes; my first answer to cl-vk7's question would have been wrong by it too            | me, minutes later, when the count was the same for both heads | one more run                                                         | counting where the thing is done, as `check.ts` starts it, and not by what the started one says                             |

## Checks run again

The stop between the stages, at `5a605583` again and at `02d1ab5c`, since the first trial had hidden the fault.

## Each new check, run on the right code first

None written by me. Each of the fifteen faults was planted on code whose cases had passed.

## Once it's landed

- **Went well:** the reviewer gave the runs to somebody, and each of the three of us found a part the others hadn't.
- **Didn't:** a trial's own help went unsaid.
- **Differently:** a trial's message says what it adds that the real thing hasn't.

Done: 2026-12-27.
