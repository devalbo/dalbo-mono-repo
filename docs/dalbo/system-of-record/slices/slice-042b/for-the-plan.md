# For slice-042b's plan

By cl-albo1. What its plan has to take in, kept here till it's written.

- **slice-062g is built before clankers are left to a monitor with devalbo away** (devalbo, 2026-12-29T17:46:37.432Z: "just figure out things that would depend on it and note it with them"). A write killed between two stores leaves every command after it refused, `STORE_PARITY`, till somebody runs `facts copy`. A monitor's look is refused with the rest, and it gives up after 30 of those, at a look each 10 s: about five minutes, for every clanker's monitor at once, and with nobody there to mend it. With slice-062g the next write finishes it. By reading slice-042a's plan and contract, not tried.
  - **slice-042a itself doesn't need it:** devalbo is there while it's tried, and `facts copy` puts it right.
  - **A look only reads, and it's a write that finishes.** With every clanker waiting there may be none. slice-062g gives a read its rows where a stopped write's note explains the gap, so looks go on all the same: a case for slice-042b's trial.
