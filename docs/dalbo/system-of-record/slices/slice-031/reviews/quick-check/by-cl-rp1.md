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
