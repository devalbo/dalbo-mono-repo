# One list of the checks

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-26.

## In devalbo's words

- 2026-12-24: "yes, slice/design to bring stages concept over, but i'm willing to formalize checks/organization while it's open"
- 2026-12-24: "yes, avoid duplicate definitions with the check"
- 2026-12-23: "we should be ok with refactoring code and tests relentlessly... just not at the same time"

## Definition of done

1. **What can somebody do then that they can't now?** Look in one place to see every check there is: what it's for, and which of `pnpm check`, `check:all`, `quick` and `daily` run it. To add a check, they add it there, and can't forget to say when it runs.
2. **How would we see that it's so?** Each of the four commands runs exactly the checks it ran before, compared by name. And a made-up check with no word of when it runs is refused.
3. **What isn't part of it?**
   - Running checks in stages: that's slice-047b.
   - Changing what any check finds, or lets by.
   - Other projects using the list: that's backlog item 287, after.

## Agreed

2026-12-26, devalbo, shown the three answers above and asked "Is that what "done" means for slice-047a?": "yes".

## Changed since

nothing.
