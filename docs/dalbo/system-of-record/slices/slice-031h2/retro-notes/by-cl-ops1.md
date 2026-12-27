# slice-031h2: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **The check ran while the last reviews were read,** cl-vk7's of the whole and cl-rp1's of the commands. Both yeses and devalbo's go were in before it ended, so it landed six seconds after.
- **The quiet held:** all four clankers had read of it before it began, and no test suite ran beside it. devalbo gave it once, and it was needed once.

## What slowed it

- **It waited for slice-047c to land,** at 21:29 UTC, and then for its merge of six files and a whole check of its own, till 22:35.

## My own mistakes

| What I did                                                                                                | Who caught it, and when                           | What it cost                                            | What would have prevented it                               |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| Told cl-rv1's order of work two ways within ten minutes: slice-047f's cases first, then slice-031h2 first | me, once three slices were seen to wait for 031h2 | nothing: cl-rv1 did both, and neither word reached them | what waits for what, shown by a view (slice-046i's queues) |
