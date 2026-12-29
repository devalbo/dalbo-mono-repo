# slice-046f1's build, by cl-albo1

**At `71dfada8694cda89f190dd62d3a34d37188addcd`, 2026-12-29 (UTC): nothing to change.** **Signed off there,** without waiting for a whole `pnpm check`, by devalbo's word of the same day (cl-ops1/1300): it passed at `130f702c`, and one line of code has been described since. Its builder runs the hand-off's list at the head.

## What was looked at

- **The code,** whole: the look, the two halves of the view, the adapter, the catalog. The contract is the approved one, unchanged; the scenarios are the approved ten and CHECKS-NOW-11.
- **A look changes nothing:** it opens the record and each lock's file to read alone, and makes no folder. On an empty home, the program left it empty.
- **It never says a check runs whose process has gone.** A lock is taken before its row is written, for a run and for a suite (`open/runs.ts`, `open/suiteStarting.ts`), so one that's just begun is never seen with a row and no lock. Tried: a copy of this computer's record under a home of its own, where nobody holds a lock: "no check is running", and the three open rows said as gone.
- **It holds nobody up:** a look shares a lock for a moment, and `hold` tries for 10 s. Read, not timed again.
- **`--exit-code`:** 1 for slice-062b, running then; 0 for the candidate's folder; 2 for `slice-99`, and for a record that isn't one.
- **On this computer,** three checks, one running and two waiting, the same as the record's own open rows; 2.5 s by the clock with all 13 workers busy, 0.9 s of it the processor's.
- **What changed besides:** one row off `naked-types.approved.json`, one count of `lint-counts` lower, none higher. The one new dependency is our own package, approved with the plan. It merges with slices 033d2, 049a, 062, 062b and 063 as they stood, with no conflict.

**Not run by me:** its tests, and the faults its builder planted.

## Its two questions

- **`packages/shared-dalbo-folder` as one of dalbo's own folders:** right. `dalbo` runs its code now.
- **"lets 13 workers", on a computer with fewer cores:** it doesn't matter now, since every check runs on this one. It will when the tests run anywhere else, so it's in backlog item 381.
