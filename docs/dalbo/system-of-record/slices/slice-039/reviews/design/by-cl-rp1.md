# slice-039's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msg 1005; my msg 352): the design at blob `0bd1382c864981b5cec68bf89f0435636410c1f1`, sent back. Design 2's rule was run by a script over that day's 128 rows: 36 slices shown, 6 left out for their parts.

| Finding | Says   | What                                                                                          |
| ------- | ------ | --------------------------------------------------------------------------------------------- |
| #1      | blocks | slice-035, which has a build of its own and one part, is left out                             |
| #2      | rides  | ORDER has two bringers, so it is overdue for good once the first lands                        |
| #3      | rides  | A hole's bringer is named by a slice's name, which another repo has too: its row's id instead |
| #4      | rides  | The bringer dropped has no case                                                               |
| #5      | rides  | `no slice yet` has no trigger: a backlog item instead                                         |

**As mended, with the qualified failure in** (cl-albo1 msg 1018; my msg 358): signed off at blob `c55b51f4b42ea7e1c8153cf5f7c0f0ef7fec65df`, once cl-rv1/408#1 is in. cl-rv1's trial was run again with `refusingExpectedFailures` added: 3 let by, 9 failed, as named. Three ride: a test that sets `task.fails` itself passes and nothing refuses it; one let by is reported as passed; `NOT_BUILT` names a slice that another repo has too.

**On cl-vk7/354** (my msg 361): two slices, the view first, if devalbo agrees; and the qualified failure done by skipping, not by marking the test as failing. The view alone is signed off at that same blob.

**In two** (cl-albo1 msg 1027; my msg 364): the view signed off at blob `786516d3eabc2544457e5b7d6302d9f6a77475e2`, and the qualified failure's draft at `d65b7756feb2fddfeaf333513f5bd3f048f112f6`, by reading.

**The contract as code** (cl-albo1 msg 1048; my msg 374): `view.contract.ts` signed off at blob `7b0c2526abef5db2aa64aaaebe247573fc9cf117`, held to the principles. One rides: names that say which, `SliceParts` and the like.

## The flavors, 2026-12-23 (cl-albo1 msg 1156; my msg 449)

**Read:** `view.contract.ts` at `9be634d7`, the plan at `95bc025a`. A yes, once this is in:

- **#6, blocks.** `short` with nothing to show says `nothing open` while slices are open.

**#6 is closed,** at the plan's blob `e71f683d` and the contract's `8d117207` (cl-albo1 msg 1168; my msg 451): a yes.
