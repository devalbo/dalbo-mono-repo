# slice-045b: cl-ops1's notes

I coordinated it and landed it: its first candidate, its first whole check, 13 m 56 s.

## My own mistakes

| What I did                                                                                                    | Who caught it, and when                                                             | What it cost                                                                                                  | What would have prevented it                                                       |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Sent the slice round three clankers again over a line in a later commit, when the signed head could land      | devalbo: "land 45 b"; "why was that hard to figure out, or am i missing something?" | cl-vk7 signed at 16:34 UTC; I was polled at 17:30, and it was a candidate at 17:33 only since devalbo said so | `dalbo candidate build` offering the head that's signed, and not the branch's last |
| Left slices 044 and 045b's conflicts to wait on the landing, though they were known at 16:35 and took minutes | devalbo, 17:32                                                                      | an hour in which cl-vk7 built on the old files                                                                | the conflict finder, slice-048, says so; doing it at once is mine                  |
