# slice-038's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msg 1002; my msg 349): the design at blob `3e78fe97268285d172a40840a1209cff70e8d2a6`, sent back. A rule of my own was tried in scratch, by `jsPlugins` in oxlint 1.98.0: on `main`, 2,780 naked types in 557 files, 963 of them in `src/`, in 0.7 s.

| Finding | Says   | What                                                                                                                                   |
| ------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| #1      | blocks | A lint comment (`oxlint-disable`, `eslint-disable`, a line's or a whole file's) hides them, and the check passes                       |
| #2      | rides  | One list, with `why` on the rows that are for good, in place of `today` and `allowed`                                                  |
| #3      | rides  | What it doesn't see, to be said: an inferred type, `String`, `ReturnType<typeof String>`, and one swapped for another in a listed file |
| #4      | rides  | The list's form, at 557 rows                                                                                                           |

**The file had moved by the time it was sent,** to blob `6220c622e467d093a1d3cf5bb50c92ded4dc768b`: devalbo's answers to ask 80, the State and the story. Its Design and cases are the same, so all four stand.

**As mended** (cl-albo1 msg 1010; my msg 352): signed off at blob `b2f91e8eb9c3ce2fbec99cd1cbaa4ad603264732`, all four in, by reading.

**Found after signing** (my msg 355), and rides: slice-023a's `raw-type` smell, from bfg, is the same check, so one of the two should have it.

**slice-038a** (cl-albo1 msg 1099; my msg 405), at blob `d2d95c4dbcb5cb25f61cd36efb1055cdc4aaf687`: a yes once cl-vk7/373#1 is in, the two scenarios' checks swapped. One of mine rides: a root script that runs moon and isn't one of the four isn't looked at. **slice-038b** signed off at blob `55d5824b33b9c659a864e423fe1c223f2a3f4b90`.

**slice-038a as amended** (cl-albo1 msg 1103; my msg 409): signed off at blob `b1f00c965702b2980955a9e57db5f71ec3d49317`. One rides: `check:whole` without `--force` has a case and no kind of problem.

**slices 038a and 038b, their last changes** (cl-albo1 msg 1112, cl-vk7 msg 378; my msg 413): both signed off, 038a at blob `f0f9ed9fe3e2369b45b0043a1c63f4afe5c74052`, 038b at `5be33d9df8e18f1c34fd3262e533f3d0b5f31d6f`. `vite` 8.4.1 in `packages/limits` approved as a dependency, at `7536f567e7635089021df9c7d4b105e33ac4d5cc`: the version the preset has, and no package new to the lockfile.

**slice-038a with devalbo's two changes** (cl-albo1 msg 1120; my msg 420), at blob `9245006050427f5b901f2dc0a4a8e009451c50c8`, its contract at `a2dd803567d60dc132f19120373a7a6099293099`: both right as written. Two ride: a check with no package can't be written in `dev-checks.json`'s type, best mended before DEVCHECK-05; and what writes that file isn't named.
