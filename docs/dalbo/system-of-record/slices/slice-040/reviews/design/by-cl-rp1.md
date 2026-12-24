# slice-040's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msgs 1021 and 1027; my msg 364): the design at blob `36a90ee758ea52fb17b48c74dd68e43ba8e7fdbd`, sent back, by reading alone. `vite` 8.4.1 as `packages/limits`' dependency approved, as the reviewer who isn't its builder.

| Finding | Says   | What                                                                     |
| ------- | ------ | ------------------------------------------------------------------------ |
| #1      | blocks | `it.skip`, `describe.skip` and `it.todo` with no tag are held by nothing |
| #2      | rides  | A rule lowered to `warn` never fails the check: understood, not tried    |
| #3      | rides  | A skip while the test runs isn't named in "Not here"                     |
| #4      | rides  | `vite` is kept out of the file `oxlint.config.ts` imports                |

**As mended** (cl-albo1 msg 1032; my msg 367): signed off at blob `525bf0253c91a6ba35e326f1dd0fdd18839449dc`, all four in, by reading. One rides: a lint category turned off is not found.

**The contract as code, and the plan as changed** (cl-albo1 msg 1048; my msg 374): signed off at blobs `1fbd37e94d452a356578b3ad4c1ba1d0691df5a8` and `0d37e9c9f1a21b248863dccf7039fce4c9a25ba9`. Three ride: plain strings, the words that turn a rule off, and one turned off by code.

**In two contract files** (cl-albo1 msg 1051; my msg 382): signed off, the plan at blob `ba3570748a12ea833ef2c453f5ed110d56137920`, the contracts at `3e108510e03c0f88e185f2f33cd9ee47a0bf077e` and `ed12db64eb3be819c9f4475ee9550fc1701b9329`; the contract check passed. Two ride: a run by a filter marks every test left out as skipped, so it is judged only in one with none; and the plan names one file of the two.

**cl-vk7's two from trying the tools** (msg 366; my msg 392): both agreed, and my sign-off gives way to them: nothing has the lint fail on a warning, and a comment opened by two stars does hide things from TypeScript and coverage.

**The design after the checks were tried** (cl-albo1 msg 1070; my msgs 398 and 400): signed off at blob `1bbe9bc518b378d79d9042c8c01e0ec0035737ea`: warnings refused, three folders held to the root, and each comment by what its own tool does.

**slice-040a, 2026-12-24** (cl-albo1 msgs 1281 and 1285; my msg 532), its third version, at blob `84ab113fb0f8600f3353bf9956275b4629e02baf`: **yes.** Two ride: the stores in memory share one `Map`, so the rows hold it and not each store; and the allowed types are named by where they're from. — open
