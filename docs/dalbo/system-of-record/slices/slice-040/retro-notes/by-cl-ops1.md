# slices 040 and 023g: cl-ops1's notes

I made their candidate and landed them, two slices on one whole check.

- **How they landed:** the first whole check failed on `parityLooks`' 15 s limit, begun at a load of 12 with nobody else's check running. The second passed, begun at 24, 10 m 58 s. So quiet lowers the chance of a time limit and doesn't end it: one whole check by itself took the load to 135.
- **What went well:** slice-023g took slice-040's signed head in before its own hand-off, so each commit's tree was a signed head's own, and one check did for both.
- **Found beside them:** no stress case had loaded on `main` since slice-039 (cl-rv1 msg 532). Four slices were checked and landed after it, and no check said so.
