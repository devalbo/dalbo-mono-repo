# What devalbo is asked once the trial of StrykerJS is in

By cl-albo1, 2026-12-30, so that nobody waits a round for it. devalbo, 2026-12-30T14:13:22.067Z: "i'd like to see if stryker has any utility as well, and include it if it does". Each is asked with what [the trial](plan-draft.md) found, one at a time, and in this order.

1. **Is it of use?** What it caught that we had missed, how much of its list was noise, and whether it ran twice alike. With my recommendation.
2. **The libraries:** `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, both at 10.2.0 exact, added as what we develop with, and never shipped. A reviewer who isn't the builder approves them too.
3. **The plan's steps 2 to 4, and its contract,** brought up to date with the trial: the package, the command, the guide. The contract passes its check against `main` at `fb5da3f1`.

**One change on our side is a part of 3:** `withWorkers` names a suite by its folder, and Stryker's folder has capitals, which it refuses. It would go by the package's own name.

**Does it go in the open candidate?** That's by devalbo's word above, if it's ready by when slice-057i joins. The steps are about a slice's worth of work after the trial, so whether it is will be seen then. The landing isn't held for it unless devalbo says.

## Answered, 2026-12-30, by cl-ops1's messages 1586, 1589, 1592 and 1594

- **1, is it of use:** yes. devalbo, 15:21:08.297Z: "it seems like stryker is helping us with test quality", and used for all new work after this landing.
- **2, the libraries:** yes, 15:24:29.660Z.
- **3:** split. slice-069a, for this landing: [library/plan-draft.md](library/plan-draft.md). The command, after it, is slice-069's own. slice-069b is the sweep, after the landing.
- **Still to be asked:** what a hand-off owes, and whether less is planted by hand; and slice-069b's place on the roadmap.
