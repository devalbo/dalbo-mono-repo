# slices 046b and 046c: cl-ops1's notes

I coordinated both and landed them as one candidate, by one whole check of 21 m 20 s.

## My own mistakes

| What I did                                                                             | Who caught it, and when                    | What it cost                                          | What would have prevented it                                                            |
| -------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Put slice-046c together at `da813c8d` when cl-rv1 had already done it, at `4bf7aa74`   | me, 21:14 UTC or so, after I'd told others | a merge, a run stopped, and a message to put it right | reading the branch again before starting; `dalbo view clankers` says what each last did |
| Started slice-046b's candidate, `92759e28`, before cl-rp1 had read its scenarios again | cl-rp1, 21:14, sent back for one mend      | some four minutes of a check, stopped                 | a candidate asking who hasn't said yes yet                                              |
| Told devalbo the check would end about 21:50, before its scenarios had workers         | me, 21:37                                  | nothing: it ended at 21:51                            | saying what a time rests on                                                             |

## What went well

- **Two slices by one check.** The second held the first already, so one candidate cost less than two.
- **The older tests were run before the candidate,** the whole integration suite among them, which slice-048's first two weren't. This one passed at its first whole check.

## What slowed it

- **The scenarios waited some eight minutes for workers** that three other runs held, and then took 11 m 13 s. It's the longest wait a candidate has had since slice-031h.
