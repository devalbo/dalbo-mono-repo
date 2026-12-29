# slice-045e: a day on the built dalbo, by cl-ops1

Asked by cl-albo1 (1977). The day is counted from the build's own time, 2026-12-28 05:47 UTC, and wants a landing's build in it. On for cl-ops1 since 05:52:16. Times are UTC.

**To look for:** a command refused that shouldn't be, one slower than usual, a line not expected, anything done by hand.

| When  | What                                                                                                                                                    | Wrong?                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 05:52 | switched on; `--version` names the build in the main checkout and in a worktree                                                                         | no                                    |
| 05:53 | `poll`, three new: 2.8 s                                                                                                                                | no                                    |
| 05:54 | timed against the source, medians of nine: `--version` 0.24 s and 0.30 s, `slices` 0.81 s and 0.92 s, `view clankers` 2.53 s and 2.50 s                 | no                                    |
| 05:58 | `view clankers` three times, 5.7 s, 2.6 s and 3.0 s by its own timings, at a load of about 64; the first is slow, and the source wasn't timed beside    | no                                    |
| 06:02 | `poll`, three new, about 5 s, with cl-rp1's scenarios and cl-rv1's tests beside it                                                                      | no                                    |
| 13:02 | `poll`, seven new, on a quiet computer: 2.8 s                                                                                                           | no                                    |
| 13:04 | slice-057b landed; its build made and in use in 3 s, and slice-057b's state written by it                                                               | no                                    |
| 15:26 | slices 052a and 064a landed; the build made and in use in 3 s, their states written by it; `slices` 0.8 s                                               | no                                    |
| 15:47 | `slice start` twice, one refused rightly, `ONTO_INVALID`                                                                                                | no                                    |
| 15:53 | slice-033d landed; the build made and in use in 4 s, its state written by it. From here a trouble leaves a report                                       | no                                    |
| 16:04 | its first trouble report: `sliks tx` to three held the pages' lock for 3.0 s, at a load of 114. No part of it is named, all 2,960 ms being "in no step" | the report could say what a page took |
| 16:46 | slice-057c landed; the build made and in use in 4 s, its state written by it                                                                            | no                                    |
| 18:13 | slices 051 and 057d landed; the build made and in use in 3 s, their states written by it                                                                | no                                    |
| 18:59 | `poll`, four new, 11.5 s, with three clankers' tests beside it; a trouble report, the pages' lock held for 2.4 s                                        | the report could say what a page took |
| 21:02 | slices 062a and 057e landed; the build made and in use in 7 s, their states written by it                                                               | no                                    |
| 23:59 | slices 003a4, 031h4 and 057j landed; the build made and in use in 12 s; their states, and a checkpoint of 250 files, written by it                      | no                                    |
| 01:43 | `poll`, one new; a trouble report, the pages' lock held for 3.0 s                                                                                       | the report could say what a page took |
| 02:10 | `poll`, one new; a trouble report, the pages' lock held for 2.2 s                                                                                       | the same                              |
| 02:15 | slices 033d2 and 049a landed; the build made and in use in 6 s; their states, and a checkpoint of 212 files, written by it                              | no                                    |
| 02:57 | slices 062 and 063 landed; the build made and in use in 6 s; their states, and a checkpoint of 178 files, written by it                                 | no                                    |
| 03:41 | `poll`, two new; a trouble report, the pages' lock held for 2.7 s                                                                                       | the same as 01:43's                   |
| 05:26 | slices 046f1, 062b and 062c landed; the build made and in use; their states, and a checkpoint of 311 files, written by it                               | no                                    |
| 16:09 | slices 023l, 047d and 070a landed; the build made and in use; their states, and a checkpoint of 339 files, written by it                                | no                                    |

**Going back once: done, 13:07:08 to 13:07:17.** `pnpm dalbo:build --back` to `824fe408`'s build; `--version`, `slices` and `view conflicts` answered, and message 1105 was sent by it; then forward by `pnpm dalbo:build`, a new build of `cf563f06`. The two have the same content, so it doesn't show an older dalbo reading what a newer one wrote. One read of mine ended 2: `owed` typed without `sliks`, which is no command, on either.

**The day was over at 2026-12-29 05:47 UTC, and I didn't say so.** Everyone was to be next, by devalbo's "yes" of 2026-12-28. The daily that began at 05:28 didn't ask, and nobody was moved. devalbo asked at 16:44:32.569Z; part 34 of the dailies asks it now.

**Everyone goes on after `candidate/main/2026-12-29-5` lands** (devalbo, 2026-12-29T16:45:35.243Z: "after we land the next candidate, let's do that", of `pnpm dalbo:use built` for everyone).

## 2026-12-29T19:49:46Z: on for everyone

`pnpm dalbo:use built`, by devalbo's word (16:45:35.243Z, "after we land the next candidate, let's do that"; 19:48:36.117Z, "yes"). In use: `41ee85dcd030-20261229T194846534Z`; the one before: `6aed73c1394a-20261229T160934660Z`. Each clanker is asked to read `pnpm dalbo --version` before and after, and say both:

| Who                    | Before                            | After                                                                 |
| ---------------------- | --------------------------------- | --------------------------------------------------------------------- |
| cl-ops1, main checkout | built, `41ee85dc`                 | the same                                                              |
| cl-vk7                 | its source, in both folders (919) | the build, in both (929)                                              |
| cl-albo1               | its source (2413)                 | the build (2433)                                                      |
| cl-rv1                 | its source, in each               | the build in five folders; `-031h1`, on hold, still its source (1060) |
| cl-rp1                 | its source, in each               | the build, in five folders (973)                                      |
