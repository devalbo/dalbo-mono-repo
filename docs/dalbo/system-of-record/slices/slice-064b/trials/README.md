# slice-064b: trials on throwaway clones

By cl-rp1, 2026-12-30, on clones of the slice's branch, which has the open candidate in it, not of `main`. Each report's first line is its command.

| Trial                                              | Report                                     | What came of it                                                                                                                                                                                                                     |
| -------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a folder moved inside `dalbo`                      | `move-inside-dalbo.txt`                    | `dalbo`'s types pass; of 481 unit tests chosen, 1 fails, `errorsMet.test.ts`, which names the folder in a string: the report lists that line. `imports:by-name` finds nothing to write                                              |
| a file moved from `dalbo` to `facts`               | `move-between-packages.txt`                | the types of six packages pass, and `facts`' 274 unit tests and 389 of `dalbo`'s, the ones chosen. `lint-counts` and `code-smells` are past for `facts`, since what the file has is now counted there: whoever moves it mends those |
| run again on a folder that's half moved            | `move-run-again-on-half.txt`               | refused, nothing saved. The half was made by hand, from a whole run. Put back by git, the new files taken away, and run again: the same tree as one run                                                                             |
| two at once, before there was a note               | `move-two-at-once.before.txt`              | one ends 0 and the tree is one run's; the other ends 2, `ENOENT`. That's why there's a note now                                                                                                                                     |
| two at once, and one killed as it saves            | `move-killed.txt`, by `killed.py.txt`      | two: one ends 0, the other is refused, `another-is-running`. Killed with all 12 files changed: refused, says what to do, and changes nothing; put back by those steps and run again, the same tree as one run                       |
| imports that come to be of the package's own index | `own-index.out.txt`, by `own-index.ts.txt` | seven small cases, each compiles: two names from two files, `* as`, renamed names, a moved test with one name from the index and one from `shared-test`, and a test's helper                                                        |
| a fact's key renamed, `sliceStartedOnBranch`'s     | `rename-a-facts-key.txt`                   | below                                                                                                                                                                                                                               |

## Which test fails when a fact's key is renamed

`planDraftedIn` made `draftedFrom`, with `--with-schema-keys`; without it, it's refused.

- **The types first:** 5 errors in `dalbo`, at places `rename` doesn't follow, where the row is written as an object of a type worked out from every kind.
- **`store-sqlite`, 7 of 237:** the one to go by is `sqliteStore.test.ts`, "make every fact type's table, with exactly its columns". The table has the old column until there's a migration.
- **`facts`, 6 of 274:** `kinds.test.ts`, `fullRows.test.ts` and the memory store's.
- **`dalbo`, 122 of 3,190:** many since `sliceStarting.ts` still writes the old key. Its suite wasn't run in that clone without the rename, so not all may be the key's.
- **Not run:** `store-json`'s and `store-evolu`'s tests.

So a test does fail, and the README's rule is enough.
