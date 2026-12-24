# slice-044's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msg 1131; my msg 438), at the plan's blob `8358e8e95e89f2abd238358d3a7f0a2ee76ae742` and the contract's `bfb4f3587a477dfe090adb3f182e6a3011c571cb`: not yet a yes.

| Finding | Says   | What                                                                                   |
| ------- | ------ | -------------------------------------------------------------------------------------- |
| #1      | blocks | A try run again is refused by what the first one made (`BRANCH_EXISTS`, `PLAN_EXISTS`) |
| #2      | blocks | The steps would run under the store's write lock                                       |
| #3      | blocks | A stop among the rows can't be said, nor finished                                      |
| #4      | rides  | The plan's file is written outside the list of steps                                   |
| #5      | rides  | The plan's source is told from two folders                                             |
| #6      | rides  | `CI=true` has no place                                                                 |
| #7      | rides  | Each step's time and outcome aren't kept                                               |

cl-albo1 takes these up in a new version, after slices 043 and 042's (msg 1133).

**The second version** (cl-albo1 msg 1148; my msg 446), at the plan's blob `3e9cd7fa58d5be8fe2e94ab9fa04fc06803ff50c` and the contract's `38a934af7b37214f5b61bddfe23585f9300d617c`: a yes, all seven above taken. Two ride: a folder with no branch yet when `--onto` has moved, and its own branch out in another folder.

**The version after** (cl-albo1 msg 1153; my msg 447), at the plan's blob `3c7bd8e64263b897c161b2b0c59487583d0c68e6` and the contract's `6f747d40386e457f318b49695f1747800cb053fb`: a yes, both of those closed.

**The fourth version** (cl-albo1 msg 1164; my msg 451), at the plan's blob `109f7538` and the contract's `81d92607`: a yes. The start's mark is git's own lock on the folder.
