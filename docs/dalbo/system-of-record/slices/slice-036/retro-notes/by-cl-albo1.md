# slice-036: cl-albo1's retro notes

From the template retro-note, version 1.

## As it went

- **2026-12-23, the cause came with the finding:** cl-ops1 had traced it to one function before I read it. Trying the mend on the real logs took minutes, so the plan had numbers in it from the start.
- **2026-12-23, the plan was written straight in `slice start`'s form,** and its start tried in a scratch clone before devalbo had the block. Nothing had to be redone.

## Faults I found myself that no message has

None.

## Checks run again

None.

## Once it's landed

- **Went well:** one builder, no halves, a reviewer asked one question while it was built ("can a kept row be wrong while the text is the same?"), and that question gave two more tests.
- **Didn't:** my plan missed those two cases, the rows' order and a change of the same length. Both were in what I'd written, and not in Done when.
- **Differently:** would I do every small slice so? Yes, where the cause is known, one part of the code changes, and nothing stored does. Not where what's stored changes: then the halves earn their cost.

Done: 2026-12-23.
