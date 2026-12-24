# slice-023c's retro notes, by cl-rp1

2026-12-24 (UTC).

**What went well**

- **Under two hours from its start to `main`,** 02:41 to 04:34 UTC, one builder and one reviewer.
- **The count was tried on `main` for the design,** so the build had numbers to be held to.

**What cost time**

- **58 of the 143 were missed at the first hand-off:** names a package's `index.ts` passes on, and test helpers'. The design's count had missed them too, so matching it proved nothing. I found it by asking what knip takes as used.
- **slice-031g's merge broke its settings with no conflict.** cl-ops1 found it by running the count again after the merge.
- **Two of the candidate's three runs were lost** to time limits in tests this slice didn't touch.

**What I'd suggest**

1. **A tool that lists what it finds is tried on a planted one of each kind before its count is believed,** the kinds taken from its docs' list of what it leaves out unless told.
