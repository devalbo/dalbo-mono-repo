# slice-031's contracts, by cl-rp1

## slice-031f's, round 1, 2026-12-23 (cl-albo1 msg 892; my msg 301)

**The base:** `031f-tags.contract.md` at blob `72c1e93a`, `031f-tags.contract.ts` at `99f7efc6`, neither committed. Begun on `6e821cfb` and `a51dbd2d`, which changed under me with cl-rv1/379's six in. Read against the approved design and slice-031b's head, `5ac8477f`. In full in msg 301.

**1. (`cl-rp1/301#1`) Certain; contract, blocks. A tag in a `shared-test/` file stops the suites that import it.** Tried on Vitest 5.1.2.

**2. (`cl-rp1/301#2`) Certain; contract, blocks. 26 scenarios change store set, and TAG-09 says none does.** `@parity` runs on the paired set, `@storeless` on SQLite's; both become `store-setup:none`.

**3. (`cl-rp1/301#3`) Certain; contract, blocks. A file in `shared-test/` has no one type,** run as `unit` by the stores and `integration` by `dalbo-store-tests`.

**4. (`cl-rp1/301#4`) Certain; contract, blocks. An `Examples` table can't be told from a `describe`,** and one may have an ID where the other may not.

**5. (`cl-rp1/301#5`) Likely; contract, rides. A file that doesn't parse has no answer, and could stop a whole run.** `parseAst` throws, tried; that the list's making would stop the run is read, not tried.

**6. (`cl-rp1/301#6`) Certain; contract, rides. A run by filter can't show what's skipped;** `vitest list` can. Tried.

**7. (`cl-rp1/301#7`) Certain; design, rides. A stress test with no phase written runs in the check.** Tried.

**8. (`cl-rp1/301#8`) Question; contract, rides. Whether `featureMarks.test.ts` goes.**

**Verdict: agreed once 1 to 4 are written in as asked, with no other look.** Something else chosen on 2 or 3 comes back to me.

**1 to 8 are closed,** read where they're written, in the contract devalbo approved on 2026-12-23, blobs `83921c86` and `337e6b6f` (cl-albo1 msgs 896 and 901; my msg 302).

## slice-031b's, its two late changes, 2026-12-23 (cl-albo1 msg 892; my msg 301)

**The base:** `031b-packages.contract.md` at blob `7b25e93f`, not committed; the branch's copy, `b7696af1`, is older. Read: the `shared-test` entries, and `dalbo-store-tests`, against the code at `5ac8477f`. The build isn't reviewed here.

**Verdict: right, both.** No findings.

**slice-031f, 2026-12-23:** the fences commit added to its contract, blob `89acc18b0cdba98b8764c982ded67d5e64ff73ec`: right, but for one that rides, that `dalbo-limits:coverage` takes the lint's config as an input. My list of 49 imports sent to cl-vk7 with it.

**slice-031e, 2026-12-23** (cl-albo1 msg 921; my msg 312): signed off at blob `b71b903e82452cc4e743874e369dcbfc842fc6e2`, read against the design and nothing run. Seven ride, `cl-rp1/312#1` to `#7`: kill at each step in turn; the kill module misses `truncate` and `cp`; DAILY-06 and 07 in part as tests; rows by hand mixed into the day's; STRESS-06's runs; `StoreSet` twice; three docs. For devalbo: "the next command works" is now "works, or does once its own advice is followed".

**slice-031g, 2026-12-23** (cl-albo1 msgs 924 and 925; my msg 315): sent back at blob `c2cb2611fed23c5234edaeec968fd91d5c1a607b` for one that blocks, `cl-rp1/315#1`: a schema, pattern, `Map` or `Set` inside a constant is written out without its rule, tried, so the 36 kinds of row can change unseen. Two ride. My five of msg 311 are met.

**slice-031g again, 2026-12-23** (cl-albo1 msg 930): signed off at blob `f4fcf5ddcb94a3b1dd4249e5f1d390534c9aecc2`, what changed and its script read, nothing run. My three of msg 315 are met.

**slice-031g, the last reading, 2026-12-23** (cl-albo1 msg 934; my msg 321): signed off at blob `3b0b3b3be8d28b55816b1b96cfe5287d81715ca9`, read whole, nothing run. Two ride: the script that writes the fingerprint as an input of its task, and `bin/` in the table but not in `quick-unit`.
