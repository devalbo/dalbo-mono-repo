# Suspected flakes

Before a failure is put down to load or a flake, its output is saved and a row added here
([P7](../../guide/practices.md)). A second try reruns only what failed.

| Date       | Test                                                   | Commit                               | Output saved at                                                                                                                      | Second try                                                                                            | Who      |
| ---------- | ------------------------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | -------- |
| 2026-12-12 | `dalbo:coverage` (vitest exit 1; which test not known) | `2ae1a0b` on `slice-002-slice-start` | not saved: only its last lines, "Task dalbo:coverage failed to run. Process vitest failed: exit code 1"; load average about 20 to 23 | passed twice, but rerun whole (`npx vitest run`, then `pnpm check`), not only what failed, against P7 | cl-albo1 |
