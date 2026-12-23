# slice-031b: cl-rp1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As the plan's and contract's reviewer, and the reviewer for `main`.

## As it went

- **2026-12-23, I did the verifier's work at the review for `main`** (devalbo: "ah, ok... you're doing the verifier's work now"; then, of the hand tries, "that's fine... that's what the plan was"). The plan had no halves and planting was by hand, which I'd approved; a second round of it at my review was my own choice. cl-vk7, cl-rv1 and I planted 253 imports between us, and none was kept as a test. **What would have shown it sooner:** asking, at the contract, why case 1 wasn't a test.
- **2026-12-23, my comparison of the two dalbos on broken stores was hollow three times:** a wrong command, no workspace to run in, then a wrong option. Each time all stores came out "the same", as nothing had run. The first was left running in the background and read late. **What would have shown it sooner:** stopping when `init` or the first write fails, which the script did from its second go.
- **I miscounted my imports:** 43 in msg 303, and 49 in truth.

## Faults I found myself that no message has

None.

## Checks run again

None of dalbo's suites, but `dalbo-store-sqlite`'s unit tests: three times, once on the right code and once on each fault.

## Each new check, run on the right code first

- **The planted fault, the trial:** two, in the two places that put SQLite's words for drizzle's. The right code first, 171 passed; then 6 and 2 failed. Some seconds a run; not timed apart.

## Once it's landed

- **Went well:** nothing was found in what the slice moved. Its two late faults were in the fences, which it wrote new.
- **Didn't:** the contract's reviewer let "planted" stand for a test.
- **Differently:**
  1. A slice goes without a verifier's half only where it adds no new rule or check.
  2. A contract that says "by hand" says why it isn't a test.
  3. A hole found by hand is fixed with a test that would have caught it.
  4. At the review for `main`, I ask whether each promise has a check and send back one that hasn't, in place of trying it by hand. The one planted fault stays.

Done: 2026-12-23.
