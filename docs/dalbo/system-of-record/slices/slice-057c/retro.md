# slice-057c's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-vk7's and mine; cl-rv1 had no part, and wrote none), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `fb92d93c23f3b776d1edea4568911bde7fde8bb1`.

## Went well

- **The old code and the new were given the same 25,032 inputs** (cl-vk7), which said more than reading could.
- **Its review found a fault nobody would have seen by reading:** the seeded generator could give one number for ever, and all 858 tests passed. Every property check draws from it (cl-vk7, cl-ops1).
- **What the review only complained of was mended too,** the same hour (cl-vk7, of cl-ops1).

## Didn't go well

- **It took four candidates,** since its review's finds came in three rounds, after the hand-off (cl-ops1, cl-vk7, cl-rp1). **A question for devalbo: ask 51.** The gaps would have been found by faults planted before it.
- **It was signed with gaps let go, and two finds were sent on to other slices** (cl-ops1, cl-vk7, cl-albo1). **A step in the process: `merging.md`, "No leftovers by default",** since that day.
- **The style guide was a landing behind on `max-depth`** (cl-albo1). **A step in the process we have:** a plan that changes a rule names the guide's line. This plan didn't, as the change came in the build.
- **18 minutes of a stopped check's 19 were a wait for workers** (cl-ops1). **A tool: slice-031h4.**

## Our own mistakes

| What was done                                                                   | By       | Who caught it, and when  | What it cost                              | What would have prevented it                                |
| ------------------------------------------------------------------------------- | -------- | ------------------------ | ----------------------------------------- | ----------------------------------------------------------- |
| Planted few faults in code that was only being cleaned                          | cl-rp1   | cl-vk7, in the review    | three rounds                              | planting in what's cleaned, before the hand-off: ask 51     |
| Took out a `let` for `Atomics` and a growing list, harder to read than it was   | cl-rp1   | cl-vk7, in the review    | a commit by cl-ops1                       | asking if the line is plainer, and not only its count lower |
| `Reflect.set`, which gives false where `Object.assign` threw, and nobody looked | cl-rp1   | cl-vk7, in the review    | a commit by cl-ops1                       | trying a replaced call where it fails, too                  |
| Signed it off with five missing tests, left for another slice                   | cl-vk7   | devalbo, on reading it   | a sign-off taken back, and a landing held | no leftovers by default                                     |
| Called two more gaps "next to nothing"                                          | cl-vk7   | cl-vk7, writing the file | none                                      | the same                                                    |
| Left the generator's going on without a fault till the third round              | cl-vk7   | cl-vk7                   | a candidate                               | a list of what each function promises, made first           |
| Made a candidate with seven known gaps                                          | cl-ops1  | devalbo                  | a stopped check                           | no candidate while there's a leftover                       |
| Moved two finds to slice-057d, an hour after devalbo's first word on it         | cl-ops1  | devalbo                  | none                                      | the same                                                    |
| Wrote "198 rows" for 78 rows, down by 198                                       | cl-ops1  | cl-vk7                   | none                                      | `rows.py` saying which it counts                            |
| Gave its finds homes in slices 057d and 057g                                    | cl-albo1 | devalbo                  | a round of messages                       | the rule in `merging.md`                                    |
| Left the style guide's line a landing behind                                    | cl-albo1 | cl-ops1, before the land | none                                      | the plan naming the guide's line                            |

## What came back

| Reason  | Sent back | Found by its maker | Blocked | Could have been caught at      |
| ------- | --------- | ------------------ | ------- | ------------------------------ |
| check   | 2         | 0                  | 2       | the build, by planting         |
| code    | 2         | 0                  | 0       | the build, by reading it again |
| docs    | 1         | 0                  | 0       | the hand-off                   |
| wording | 1         | 0                  | 1       | the landing page, as it's made |

- **Counted from the entries of cl-vk7/750 to 756:** six. The first was sent twice, let go and then blocking, and is counted once; it's seven gaps, and the second is one.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** not kept.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

1. **A clean-up plants faults in the source it cleans, before it's handed over.** Ask 51. "All new code" is the rule, and a clean-up's code isn't new, so it's been left to the review: eight gaps here, and 21 faults that got by in slice-057d. **devalbo, 2026-12-28: "yes",** with the faults planted in a throwaway copy, never in the slice's folder.

## Onto the backlog

- Nothing.
