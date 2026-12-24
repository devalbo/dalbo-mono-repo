# slices 023e and 023e1: cl-ops1's notes

I made their candidate and landed them.

- **How they landed:** the first whole check passed, 15 m 24 s, beside two builders' checks.
- **What went well:** cl-rp1 read the commands before devalbo was asked, and found that the state's block had devalbo's answer in it already. The two landed as one commit, so `main` never had one that fails its own check.
- **What the candidate waits for:** the scenarios alone, for its last ten minutes. Every other task was done by 15:01 UTC.
