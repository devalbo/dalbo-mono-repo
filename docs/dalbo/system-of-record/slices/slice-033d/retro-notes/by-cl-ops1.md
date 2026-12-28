# slice-033d: cl-ops1's notes

As it landed, 2026-12-28 (UTC).

- **What went well:** the join was made and its check begun three minutes after `main` moved, and it passed in 20 m 27 s, with 49 of its 64 tasks from the cache.
- **What the trial was worth:** reading six reports cold found three things to add that no test would have. I had one wrong, a log taken for a page, and that's the one that matters most.
- **Two joined it at once:** cl-rv1 and I each put it together with `main`, and the two were the same. A line on the board, that a join is being made, would have saved one of them.

## My own mistakes

| What                                                                                                                                              | What would have prevented it                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| I showed devalbo a start with `--onto main` that dalbo refused, since slice-003a has a branch; it was refused so on 2026-12-14 and 2026-12-21 too | `slice start` tried without writing, before it's shown |
