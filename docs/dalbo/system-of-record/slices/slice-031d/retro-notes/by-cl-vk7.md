# slice-031d: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

## As it went

- **2026-12-23, the shared results shared nothing for `lint`:** its config was given by a whole path, so its hash differed in each worktree, and moon said nothing. The trial before the design used four tasks and `lint` wasn't among them. Trying every kind of task would have shown it.
- **2026-12-23, `tests/unit` went past 12 entries** with a folder I'd added, committed before `sizes` was run. Found by chance, in the trial of the shared results. `sizes` takes under a second: run it with any new folder.
- **2026-12-23, four import scenarios failed on the JSON store alone** once `with-json` no longer kept them off it: they type the command with no `--root`. I tagged three `with-sqlite`, which quietly took them off Evolu alone, and only the whole check's counts, held against slice-031f's scenario by scenario, showed it. All four use the set's own store now, on every set. A tag that narrows is a check taken away: look at which sets it drops before writing it.
- **2026-12-23, the times were started twice.** The first run was beside cl-rv1's stress tests, the load at 280, and was stopped: I'd looked at the load, and not asked whose it was or how long it had to go.
- **2026-12-23, a table by hand of what differs between two whole checks** took a script (`checks/store-sets/sets.py`) that has to work out which set is which, since the report doesn't name them. The report could.

## Faults I found myself that no message has

- slice-031d at work not committed yet, before e67cdcb8
  - plan, rides: ALL-09e left SQLite's file read-only, so the comparison after it couldn't open it

## Checks run again

None, with nothing changed.

## Each new check, run on the right code first

- **The rows compared,** all the stores together, every feature: passed but for one scenario it couldn't open, mended; 318 s, at a load of 25 to 77.
- **`store-read-only.feature`:** passed, nine scenarios. Its own time not kept.
- **A task's paths, never whole:** passed; under a second, with the preset's other tests.

## Once it's landed

- **Went well:** one hand-off, approved at that head with nothing sent back that blocked, and landed as it was: the whole check rested on is the head's own. The Done when boxes were ticked in the hand-off's commit, as slice-031f's note asked. Holding the whole run's counts against slice-031f's, scenario by scenario, found the three imports that had gone off Evolu, which a pass alone didn't show.
- **Didn't:** 41% quicker, where 57% was designed for. The design's figure came from adding each scenario's own time, and I built to it without trying it on a real run first. And nothing fails if the hook that compares the rows isn't called (cl-rv1/417#1): I planted faults in the rows, and none in whether they're looked at.
- **Differently:** a gain a design promises is tried once, roughly, before the build, on the machine it's for. And a new check has one more fault planted, that it isn't run at all.

Done: 2026-12-23.
