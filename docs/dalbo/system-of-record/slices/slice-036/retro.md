# slice-036's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-vk7, cl-ops1 and mine, each saying Done), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `aedd213662cc51c049121a86e6925884c53f3d82`. Closed 2026-12-23.

## Went well

- **The cause was known before the plan was written,** traced to one function, and the mend tried on the real logs in minutes, so the plan had numbers from the start (cl-albo1, cl-vk7).
- **One exact question was asked of the plan while it was built,** "can a kept row be wrong while the text is the same?", and it gave two more tests before the full check, not after (cl-albo1, cl-vk7, cl-rp1).
- **From the approval to the push in about half an hour,** nearly half of it the full check; one message asked for a quiet machine, and everyone stopped (cl-ops1).

## Didn't go well

- **The plan missed two cases that its own words held:** the rows' order, and a change of the same length. Both were in the text, and not in Done when (cl-albo1).
- **Two of us first had a check that proved nothing.** cl-vk7's test for the rows' order failed on the right code too, so its failing on the fault would have looked like proof. My comparison hardly met a kept row, so a planted fault got through.
- **Two slips in our own files,** both put right at once: an estimates file written whole over an earlier row (cl-vk7), a time written a minute ahead of the clock (cl-ops1).

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at                                        |
| ------ | --------- | ------------------ | ------- | ---------------------------------------------------------------- |
| check  | 2         | 2                  | 0       | the plan's Done when, for the two sent back; the first run, both |
| docs   | 0         | 1                  | 0       | where it was                                                     |

- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** none by mistake. The full check ran at `438b21dd` and again as the candidate, as meant.
- **Files expected, and changed:** three test files the plan didn't name, since `readAll` became `readingAll`.

## Proposals, for devalbo

1. **A new check is run on the right code first, then on its fault,** and must pass and then fail. The guide asks only that it's seen to fail. A comparison by random tries also says how often it met what it's about (cl-vk7, cl-rp1): building.md.
2. **In a slice with no halves, the plan may say that the reviewer's approval for `main` is the hand-off** to the scribe. Here it reached cl-ops1 first, was taken as one, and cost nothing (cl-ops1): merging.md 1. It changes devalbo's words there, of 2026-12-13: "for small slices, it should still be handed off to integrator for candidate merging".

**devalbo's answers, 2026-12-23** (cl-rp1's ask 24): "1 - we can try it, but we should record how much time it adds; 2 - this is fine".

- **1, on trial.** Whoever writes a check keeps what its run on the right code took, in their retro note; each slice's retro adds them up, and devalbo decides from those whether it stays. How it's kept is cl-rp1's reading, not devalbo's words.
- **2, taken.** cl-ops1 still asks the owner that nothing more is to go in, before the land.

**Not a proposal, for when a slice is planned:** cl-albo1 would do every slice so where the cause is known, one part of the code changes, and nothing stored does.

## Onto the backlog

Nothing: no finding rode past the land.
