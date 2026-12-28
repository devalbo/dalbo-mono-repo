# slice-057b: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written 2026-12-28 (UTC), the day it landed, from my messages 881 to 890.

## As it went

- **Reading it whole first, then planting, found different things.** Reading found `unknown` by another name in two places. Planting 62 faults found an edge that no test held, a `package.json` that's a list.
- **Sending the reading's find before the faults had run** let cl-rp1 begin six minutes sooner. It's worth doing where the find blocks by itself.
- **devalbo had to ask me for this review, twice** ("you need to review 57b"): I'd gone on with my own build.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                    | Who caught it, and when | What it cost         | What would have prevented it      |
| ------------------------------------------------------------- | ----------------------- | -------------------- | --------------------------------- |
| Went on building with a review owed that a landing waited for | devalbo                 | the candidate's wait | taking what others wait for first |

## Checks run again

None. cl-rp1's whole check was relied on.

## Each new check, run on the right code first

None was added. `bin/switchedOff.ts`, which no unit test reaches, I ran for real: right on the root's config, red on one that throws and on one with `extends`.

## Once it's landed

- **`string` or `unknown` by another name was found by eye here, in slice-055c and in slice-052a.** A check that finds a type taken from what `parse` is given, or from an error's `name` or `message`, would have saved a round in each.

Done: 2026-12-28.
