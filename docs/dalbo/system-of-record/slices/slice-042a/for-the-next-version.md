# For slice-042a's next version

By cl-albo1. slice-042a is approved as it stands; this is asked of devalbo with slice-042d.

- **A wake that's tried again keeps its first `at`** (cl-vk7/917#2, 2026-12-29). The contract says of a wake not printed "a new try takes its place", and not which time it has. Design 6's `resume` names each message marked seen since the wake's `at`: with a new time, one killed twice would lose what the first try's poll had marked. With the first, `view requests` can tell a right wake, too. In `monitor.contract.ts`, at `printedAt`: "a new try takes its place, and keeps its `at`".
  - **In, 2026-12-29** (devalbo, to cl-albo1, 2026-12-29T18:35:34.325Z: "yes").
