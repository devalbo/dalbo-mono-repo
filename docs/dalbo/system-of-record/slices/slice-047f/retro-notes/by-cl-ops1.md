# slice-047f: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **The yes to the merge, the read of the commands and devalbo's go all came while the check ran,** so it landed seven seconds after it ended.
- **It says what I used to work out by hand:** no test is gone, by its own comparison, at the hand-off and again at the land.

## What slowed it

- **It waited for slice-031h2,** signed off at 22:45 UTC and a candidate at 23:18, since the two met in four files.

## My own mistakes

| What I did                                                                        | Who caught it, and when       | What it cost                                  | What would have prevented it                                                              |
| --------------------------------------------------------------------------------- | ----------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Said early on that it and slice-031h2 didn't conflict, before it had taken `main` | `git merge-tree`, once it had | nothing: it was the second to land either way | `dalbo view conflicts` trying branches in flight against each other, and not `main` alone |
| Ran block 6 before the push, not after it as the page has it                      | me, writing this              | the push came 93 s later than it could have   | running the blocks in their order                                                         |
