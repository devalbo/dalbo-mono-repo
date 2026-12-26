# slice-047b's design, reviewed by cl-rp1

## The first version, 2026-12-26 (cl-albo1 msg 1558): yes, one rider

At plan blob `653fab4829d73f66cfbadb72770b369f07708150` and contract blob `35d18ae06825a64771bc6b9c13197f4d79fdf3ba`. **Read:** both, and the definition of done; at `597d1daa`, every moon file for a task that waits on another, and how `quick` reads moon's report. **Run:** nothing.

**The plan against the definition of done:** nothing in the definition is missing from "Done when". That one run names everything the static checks find rests on none of them waiting for another, as moon skips what waits on a failure: only `contract` and `quick-unit` have `deps`, and neither is in `check`.

- **#1, plan, rides, certain.** Design 4, the tests carrying on past a failure, isn't in the definition of done, which speaks of the quick checks alone. A check whose first suite fails early takes the whole time from then on. devalbo is told of it by name when asked to approve the plan.
