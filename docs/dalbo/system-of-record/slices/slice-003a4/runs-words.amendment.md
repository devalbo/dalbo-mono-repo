# An amendment: what `dalbo runs` says

By cl-albo1, 2026-12-28 (UTC), from cl-vk7/775, 780 and 783, and cl-rp1/866. In the contract: `runsRefusalSchema`; `began` and `endedAt` in `runListedSchema`; and what the build of `nothing-changed` needed. **What a scenario may rest on:**

- **A run's id is whole,** 22 characters, since `dalbo runs <run>` takes it whole. A commit is shown by eight characters, and `--commit` takes the full hash. A moment is UTC, `12-28 02:14`.
- **How it ended,** the last column:

  | It says                                                            | When                                                       |
  | ------------------------------------------------------------------ | ---------------------------------------------------------- |
  | `passed, 4 m`                                                      | a pass, whole; under a minute its seconds, `42 s`          |
  | `passed in part`                                                   | it was narrowed                                            |
  | `passed, files moved as it ran`                                    | a file or the commit moved                                 |
  | `passed, from the cache, and this step asks for a fresh run`       | `not-for-this-step`                                        |
  | `failed: static: naked-types`                                      | with the stage and the checks                              |
  | `not a pass: <why>`                                                | `disagrees`, one with a line dalbo doesn't know among them |
  | `running`, `never ended`, `no end recorded`                        | as the plan has them                                       |
  | then `files not committed`, `end not recorded`, each after a comma | where it's so                                              |

- **`passed, ` and then a number is a whole pass,** and nothing else may read so.
- **Under the list,** where it's so: `the newest 20 of 57`; `1 line of the log can't be read, and is passed over`. With none: `no runs of checks found`, exit 0.
- **A program ended by a signal** has dalbo exit 1.
