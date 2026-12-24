# slice-031g: notes for its retro, by cl-albo1

2026-12-24 (UTC).

- **The contract after the approved design: not worth the order.** Writing it changed five things in what devalbo had already said yes to, so part of that yes was to something else. A design and its contract are approved together now, and I'd keep that.
- **What I'd have asked at the design:** what its own tests cost the whole check. `quickRule.test.ts` starts moon many times, and `vitest-preset`'s coverage went from 9 s to about 30 in slice-031g's whole checks (cl-ops1/431). A slice about speed should say what it adds.
