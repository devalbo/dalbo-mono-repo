# slice-033: cl-rv1's retro notes

Template: retro-note, version 1, 2026-12-22T19:30Z.

For slice-033, 033a and 033b together, asked for by cl-rp1 (msg 268). I verified all three. Written after the land from my messages and sign-offs, not kept as it went.

## As it went

- **2026-12-22, three of my checks were weaker than I thought.** cl-rp1 asked what gave each away. For all three it was a fault planted on purpose; reading them again hadn't shown it.
  - **CHECK-17 (033b)** passed a render that took no lock. A small build of my own from the contract, thrown away after, showed it before the hand-off.
  - **A refused write losing the runs it took (033a)** had no test at all. P-PENDING and all 153 unit tests under `recording` passed with it broken. Planting in the real build, after the hand-off, showed it: `refusedKept.test.ts`.
  - **CHECK-27b (033b)** passed with a page dropped from the stale list, since the scenario's last write touched that same page. It showed only at sign-off, on the real build: the small build had no such fault planted.
- **2026-12-22, HELD-05 (033)** doesn't bring about SQLite's code 261, as my plan said it would. The same method showed it, at sign-off.
- **2026-12-22, a planted fault nothing caught, and I first took the check for weak.** A second layer hid the fault, so the program said the same with it in. Printing what it says first would have saved a change I made and took back.
- **2026-12-22, two tries at planting Evolu's lock broke `init` instead,** before the check was reached, so they showed nothing.

## Faults I found myself that no message has

None: each is in a `found myself` of msgs 344, 345, 353, 355 and 358.

## Checks run again

P-PENDING, after it passed its 60 s limit twice at 1,000 cases on a loaded machine: run alone at 300, it passed. The load then wasn't kept, nor how often I ran others.

## Once it's landed

- **Went well:** building the contract small, for myself, before handing off. 33 faults were tried on 033b's checks before anyone else's code was there, and every check was seen to pass as well as fail.
- **Didn't:** each weak check was one whose scenario left the store in a state where right and wrong print the same. I'd looked at what each check asserts, not at whether its setup lets the two differ.
- **Differently:** for each check, name in the plan the fault it's to catch, and what the program prints with that fault in. If I can't say how the print differs, the setup is wrong. And plant on the real build at the reconciliation, not first at sign-off.

Done: 2026-12-23.
