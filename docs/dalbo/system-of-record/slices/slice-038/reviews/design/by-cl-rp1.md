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
