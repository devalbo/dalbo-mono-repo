# slice-023c: cl-ops1's notes

I built it and landed it.

- **How long:** built in 10 minutes, 02:41 to 02:51 UTC, and on `main` at 04:33:57. Of the time between, 31 minutes were from the last sign-off to the land, for three whole checks: 2 m 19 s and 1 m 47 s failed, 11 m 11 s passed.
- **What the review caught:** 58 names that a package's `index.ts` passes on, or test helpers have (cl-rp1/497#1). I had taken bfg's settings, and they leave those out. I could have known: I never planted an unused name of each kind and looked for it in the list.
- **What broke it on the way:** slice-031g's `planted.config.ts` made knip stop with exit 2, after a merge with no conflict. Running the slice's own command after the merge found it at once.
- **The third check passed for the quiet, and nothing else.** The candidate was the same; the load was 18 at its start, where it was 92 and 188 before. After the second failure I would have waited for a slice that changes the limits. devalbo said to try again while it was quieter, and it landed within 12 minutes of that.
- **What I'd change:** look at the load before a candidate's check, and not only write it down. The quiet for its first minutes, agreed after this, does that.
