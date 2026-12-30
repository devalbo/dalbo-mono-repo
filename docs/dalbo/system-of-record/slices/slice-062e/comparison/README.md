# Two dalbos compared, for slice-062e

By cl-rv1, 2026-12-29. Throwaway scripts, not reviewed, with no tests of their own. They show that a dalbo with its insides changed prints, exits and
reports as the one before. slice-049's second step starts from them (cl-albo1/2468).

| Script        | What it does                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compare.mjs` | runs both dalbos whole on throwaway stores of the seven kinds, healthy and broken: `BRANCH=<folder> SLOTS=3 node compare.mjs all`, or a kind and a case |
| `left.py`     | reads its `differ.txt`, copied to `differ-raw.txt`, takes out what varies by run, and shows what's left                                                 |
| `side.mjs`    | gives every error to each store, in memory, at each moment: run once for each repo; `diff.mjs` compares the two                                         |
| `mixed.mjs`   | has each dalbo read the pending file the other wrote                                                                                                    |
| `times.mjs`   | times `slices` and `sliks tx` by both, by turns                                                                                                         |

**What came of it:** `compare.mjs`, the base `935c4dc8` beside `de9afa10`: 1,370 commands compared, and 356 differed by its own scrubbing, which misses a time in a
file's name. `left.py` left five, each looked at by hand: a random name that's all digits, and how wide a column of times is. None is a difference.
`side.mjs`: 4,800 compared, and 24 differ, all of them the one that's meant (cl-albo1/2462).

**What it doesn't show:**

- **the rows a command writes,** and the pages: slice-049's has to add them;
- **what's timed in a trouble report:** its slow steps, waits and holds are left out, since they vary by run;
- **a terminal's colour and width.**

**To run it again:** give it a copy of a commit, and never a worktree somebody's editing. It took about 14 minutes here, three at once, on a busy machine: its
processes aren't in the shared count of workers. The folders' names are written in it: change `HOME` first.
