# The checks run in stages

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-26; to be designed.

## In devalbo's words

- 2026-12-24: "i believe we did have different phases in bfg monorepo"
- 2026-12-24: "yes, slice/design to bring stages concept over, but i'm willing to formalize checks/organization while it's open"

## Definition of done

1. **What can somebody do then that they can't now?** Run `pnpm check` once and be told everything the quick checks find wrong, not only the first thing. And the long tests don't start on code the quick checks have already failed.
2. **How would we see that it's so?** With a format fault and a type error put in at once, one run names both, starts no tests, and says the tests weren't run and why. With nothing wrong, every check runs that runs now.
3. **What isn't part of it?**
   - Adding, dropping or loosening any check.
   - Choosing which checks to run, and where: that's slice-047e.
   - Making the tests themselves faster.

## Agreed

devalbo, 2026-12-26: "yes, part of review should cover the test removal/reasons", asked "Is that what "done" means for slice-047b?" Read as: yes to this, and a rule for reviews beside it.

## Changed since

nothing.
