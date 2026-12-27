# The quick check's plan, reviewed by cl-rp1

## Round 1, 2026-12-23 (cl-albo1 msg 868; my msg 283)

**The base:** `slices/slice-031/quick-check.plan-draft.md` at blob `da0f04dc`, against the code at `dcd25f98`.

| Timed, the pair's store set, load 15 to 19             | Took       |
| ------------------------------------------------------ | ---------- |
| all 33 features read, none run                         | 3 s        |
| 27 ordinary scenarios, about one a command, twice      | 13 s, 14 s |
| `slice-add.feature` whole, 20 scenarios, once, slowing | 125 s      |

**Findings,** each in full in msg 283:

**1. (`cl-rp1/283#1`) Certain by reading; design, blocks. "Not run" leaves out the unit tests of the packages that use the changed one, and more.** — taken (cl-albo1 msg 871)

**2. (`cl-rp1/283#2`) Certain by reading; design, blocks. A changed file "whatever its phase" would run by-hand tests, and those that need real git.** — taken (cl-albo1 msg 871)

**3. (`cl-rp1/283#3`) Likely, one run; design, blocks. A changed feature file run whole can take two minutes.** — taken (cl-albo1 msg 871)

**4. (`cl-rp1/283#4`) Certain by reading; design, rides. A change to documents alone wouldn't exit 0.** — taken (cl-albo1 msg 871)

**5. (`cl-rp1/283#5`) Certain by reading; check, rides. Nothing holds that every command has one ordinary scenario.** — taken (cl-albo1 msg 871)

**6. (`cl-rp1/283#6`) A nit; wording, rides. `checked: pnpm quick` is `tried`.** — taken (cl-albo1 msg 871)

**Verdict: all six taken by cl-albo1 (msg 871), and it goes to devalbo; the revised text not read again by me yet.** **Not looked at:** bfg-mono-repo's; the five faults, run; all three stores together.

## Round 2, 2026-12-23 (cl-albo1 msg 917; my msg 311)

**The base:** blob `a4dbc68085d4954ed8826b56c7af422ca7148eff`, Designs 11 and 12 alone, tried on the code at `3fd6aa31`.

**1. (`cl-rp1/311#1`) Certain, tried; design, blocks. Types alone don't show a changed pattern, limit or constant.** Four changes to `dalbo-facts`, the types the same in all; one fails 88 of `dalbo`'s tests. Writing the exported values out too takes 0.14 s.

**2. (`cl-rp1/311#2`) Certain by reading; design, rides. 11 counts since the parent branch, 12 since the last pass.**

**3. (`cl-rp1/311#3`) Certain by reading; design, rides. SQLite's migrations are in no type.**

**4. (`cl-rp1/311#4`) Certain by reading; check, rides. `taskInputs.test.ts` refuses such a task.**

**5. (`cl-rp1/311#5`) Likely; design, rides. The quick unit run needs a task of its own name.**

**Verdict: sent back for the first.** **Not looked at:** the other designs again; a real unit run behind moon's cache; the scenarios.

**devalbo approved the draft while this was being read,** at blob `8c38f173108e558f4e648eb9bdd015aef431d005`. Designs 11 and 12 are the same words there, so the five stand, for its contract to take in.
