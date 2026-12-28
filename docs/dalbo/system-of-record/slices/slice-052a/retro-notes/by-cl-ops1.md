# slices 052a and 064a: cl-ops1's notes

As they landed, 2026-12-28 (UTC).

- **What went well:** two slices in one check, with no file in common, and the go came a minute after the commands.
- **What slowed it:** slice-052a's own check was stopped at 14:10, by devalbo's word, and begun again with slice-064a at 14:43. The whole scenarios then waited 18 m 30 s for workers, with four kept idle for them. That's a slice of its own now (1139).

## My own mistakes

| What                                                                                                                                                      | What would have prevented it                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| I told devalbo the stress cases left were three, when they were one: my progress script takes STRESS-06 to run on four sets of stores, and it runs on two | the script reading the sets from the cases, not from a list |
| I told devalbo the check would end about 15:15, then 15:20; it ended 15:23                                                                                | saying that the total grows as it goes                      |
