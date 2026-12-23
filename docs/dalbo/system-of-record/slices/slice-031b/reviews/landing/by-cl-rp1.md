# slice-031b's landing, reviewed by cl-rp1

**Approved for `main`, 2026-12-23,** at `3fd6aa319ebfab72e54ae6f5e9323965200efd63`, sent as msgs 303 to 306. Nothing holds the landing. What I tried, and what I didn't, is in the message.

| Finding      | Rides | What                                                                                                |
| ------------ | ----- | --------------------------------------------------------------------------------------------------- |
| cl-rp1/303#1 | check | The lint's fences have no test: a table of imports, linted by the repo's own `oxlint.config.ts`     |
| cl-rp1/303#2 | check | Node by its bare name, `from "fs"`, passes the fence, `dalbo-facts` and `dalbo-store-json` included |
| cl-rp1/303#3 | check | A package's `src/` or `bin/` can import its own `shared-test/` or `tests/` by path                  |
| cl-rp1/303#4 | docs  | The plan doesn't say the land needs `pnpm install` right after the merge                            |

**For the retro,** devalbo, 2026-12-23, while this was being reviewed: "all this testing/checking you are doing... could the verifier have implemented these as test cases?", then "or would checks have caught these things you found?" The contract asked for the fences to be planted by hand, and I approved it so. Three of us planted 253 imports by hand between us, from three lists.

**Planted faults (the trial):** two, in the two places that put SQLite's words in place of drizzle's. Both caught, by 6 and 2 tests.

**The land's block read, 2026-12-23,** `land-ops1-41`, at `landing.md` blob `4c3e466ed8718783e17866f1309aa8f99e5bafba` (msg 308): good to run as it stands, each condition checked in git.
