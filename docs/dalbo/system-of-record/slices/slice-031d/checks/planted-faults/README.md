# slice-031a's planted faults, on slice-031d

By cl-vk7, 2026-12-23, on the code at slice-031d's `docs: the ordinary check and the whole one` and what's before it. Planted by [plant.py](plant.py), run by [quick.sh](quick.sh): the stores' unit tests, dalbo's unit tests of facts, rebuild and commands, the stores' shared tests, and the seams. Coverage was off, so none is caught by its threshold alone.

**All 17 were caught, and none needed a scenario.** `base` is the same copy with nothing planted, and passed. The last two aren't slice-031a's: a store that can't be written opened all the same (item 54), and `facts migrate` rewriting nothing on the JSON store (slice-012c).

| Fault                       | Tests that failed                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `all-big-write-cut`         | store-tests 8 failed; unit-facts 2 failed; unit-store-evolu 2 failed; unit-store-json 2 failed; unit-store-sqlite 2 failed |
| `base`                      | none                                                                                                                       |
| `evolu-exclusive-no-lock`   | store-tests 2 failed; unit-store-evolu 4 failed                                                                            |
| `evolu-keep-no-lock`        | store-tests 1 failed; unit-store-evolu 2 failed                                                                            |
| `evolu-list-stale`          | store-tests 8 failed; unit-store-evolu 1 failed                                                                            |
| `evolu-new-author-unseen`   | seams 1 failed; store-tests 4 failed; unit-store-evolu 2 failed                                                            |
| `evolu-write-no-lock`       | store-tests 2 failed; unit-store-evolu 4 failed                                                                            |
| `json-exclusive-no-lock`    | store-tests 4 failed; unit-dalbo 1 failed; unit-store-json 2 failed                                                        |
| `json-list-stale`           | seams 10 failed; store-tests 12 failed; unit-store-json 12 failed                                                          |
| `json-rewrites-nothing`     | unit-dalbo 3 failed; unit-store-json 3 failed                                                                              |
| `look-left-open`            | store-tests 4 failed; unit-dalbo 1 failed                                                                                  |
| `parity-exclusive-no-lock`  | seams 12 failed; store-tests 14 failed; unit-dalbo 9 failed                                                                |
| `parity-gap-ignored`        | seams 6 failed; store-tests 3 failed; unit-dalbo 16 failed                                                                 |
| `parity-one-look`           | seams 17 failed; store-tests 4 failed; unit-dalbo 6 failed                                                                 |
| `sqlite-exclusive-no-lock`  | seams 2 failed; store-tests 11 failed; unit-dalbo 1 failed; unit-store-sqlite 9 failed                                     |
| `sqlite-list-stale`         | store-tests 12 failed; unit-store-sqlite 5 failed                                                                          |
| `sqlite-refusal-not-undone` | store-tests 14 failed; unit-dalbo 2 failed; unit-store-sqlite 8 failed                                                     |
| `sqlite-unwritable-opened`  | unit-dalbo 1 failed; unit-store-sqlite 9 failed                                                                            |
