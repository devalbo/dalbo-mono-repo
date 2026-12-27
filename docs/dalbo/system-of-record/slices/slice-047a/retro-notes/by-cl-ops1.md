# slice-047a: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **From its start to `main` in two hours,** 23:07 to 01:03 UTC, with slice-047f merged in on the way.
- **The first landing whose gone tests were named by the tool:** 20, and they were the 20 the hand-off had explained.

## What slowed it

- **It was ready at 00:36 UTC, and landed at 01:03.** cl-rp1's yes was written seven minutes after the check ended, and I read it at the next poll. Nothing waited on it but slices 047b and 047g.

## My own mistakes

| What I did                                                                                 | Who caught it, and when                          | What it cost                                                                                 | What would have prevented it                                                                                                                 |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Made slice-031h1's candidate and ran its whole check before its review                     | cl-rp1 sent it back at 00:36, as the check began | a 17-minute check of a head that won't land; its times served cl-rp1's reading of the design | waiting for the first read of a slice whose design is still argued over; with an ordinary one, checking beside the review has paid each time |
| Told devalbo that slice-031h1's quiet check could be skipped, not knowing it was sent back | me, at the next poll                             | a question devalbo needn't have had                                                          | the same                                                                                                                                     |
