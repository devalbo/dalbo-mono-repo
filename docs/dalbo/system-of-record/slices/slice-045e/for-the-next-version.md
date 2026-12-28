# slice-045e: for the plan's next version

- **slice-045d's leftover** (cl-rp1/801#2, asked for again in cl-rp1/847; cl-albo1, 2026-12-28): `inUse.test.ts` makes some fifteen copies of a build, 87 MB each. They share their data where the disk can, by a clone and not a copy. It's done in this slice, whose tests make more of the same.
