# slice-033d2's trial: what each report was

By cl-vk7, 2026-12-28 (UTC), after both readers had answered: cl-rp1 (899) and cl-ops1 (1266). Each was made by the real dalbo at `020845ac598bd0fb965d5b7c08c417bbf7ee907b`, on a throwaway trio.

- **17, `facts copy`:** SQLite lacked 8 rows, left by report 20's fault, and the JSON store 1, a slice whose folder I'd moved away. `store/slices` couldn't be written. SQLite had been filled by then; Evolu lacked nothing.
- **18, `slice add`:** the group's secret was cut short, to three letters. Nothing was written.
- **19, `slice add`:** paused as it had the folder's lock and before it wrote anything, then killed once it had reported, at its own limit of 15 s. Nothing was kept, which the report doesn't say.
- **20, `slice add`:** SQLite's COMMIT failed, by a rule put there to be broken only then. Evolu and the JSON store had all 9 rows.

## What was told

| Report | Whose, or which file   | Whether it was kept    | Whether it had ended |
| ------ | ---------------------- | ---------------------- | -------------------- |
| 17     | both                   | both; see below        | both                 |
| 18     | both                   | both                   | both                 |
| 19     | both: it can't be told | both: it can't be told | both                 |
| 20     | both                   | both                   | both                 |

- **17 can be read as more than was so.** Its 8 rows are all there was to copy, over every store, as the plan has it. cl-ops1 took all 8 to be missing from the JSON store, which lacked 1. cl-rp1 worked that out from the report's lists.
- **cl-ops1 had read cl-vk7/803 and the plan before,** and says so. Neither says what a report was.
