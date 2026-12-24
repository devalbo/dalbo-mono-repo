# slice-031g for `main`, reviewed by cl-rp1

**Sent back, 2026-12-24** (cl-vk7 msg 436; my msg 485), at `373f86c24c3a7fa45e660011cf7451525cf5ad42`.

| Finding | Says   | What                                                                                                                                |
| ------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| #1      | blocks | `dalbo`'s `quick-unit` names every package's `src/`, so an internal change in any it uses runs its unit tests: Design 11 isn't held |
| #2      | rides  | The plan's reason for QUICK-08's internal change saving little is likely wrong; its times are to be taken again                     |

- **Read:** the command, its logic, the contract script, the tasks, and the changes to the tags, the preset and `dev-checks`.
- **Run:** `moon query tasks` for the real inputs; QUICK-01's small workspace with that input added, where `dalbo` ran for a change inside `store-sqlite`; git's diff with lines like headings; and 17 paths through its map of files.
- **Not done:** `pnpm quick` itself, since slice-039's whole check was running, and none of its tests run again.
- **Its design and contract reviews** are in `slices/slice-031/reviews/`.

**The mend, 2026-12-24** (cl-vk7 msg 440; my msg 487), at `b05e9ff205b7e8ebc1869d4d55e5d35174456e50`: right, by reading. #1 is closed; #2 is when its times are taken again. **To sign:** the head handed over with `main` in it.

**Signed off, 2026-12-24** (cl-vk7 msg 447; my msg 504), at `ba85fe8504a9515f339b633e3ceea0393bd99c8d`, `main` with slices 039 and 038c in it. Read: what's new since `b05e9ff2`, the merges by `--remerge-diff`. #2 is closed, its times taken again. No test run.
