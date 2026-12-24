# slice-040's retro notes, by cl-vk7

2026-12-24 (UTC). I wrote its checks, and cl-rv1 built it. Written from its commits and my messages.

**What went well**

- **The checks went in with the contract,** `ff0ba95e`, before any code, so neither of us had read the other's half.
- **Planting faults in the finished build found what the checks had missed:** 73 planted, and five cases more came of it (`b44cfe88`).

**What cost time**

- **My own files came with plain types, and with a pattern the secrets scan took for a login.** cl-rv1 had to put both right (`c7569824`). Checks handed over should pass the lint and the scans first, as code does.
- **It and slice-023a each split the same helper out of the fences' `rows.ts`,** as `planted.ts` and `row.ts`. It was one more conflict when 023a took `main`.

**What I'd suggest**

1. **Checks written ahead are linted and scanned before they're handed over,** though they fail by design.
2. **A row table that two slices add to is counted before and after a merge,** as cl-rp1 asked of slice-023a: a lost row fails nothing.
