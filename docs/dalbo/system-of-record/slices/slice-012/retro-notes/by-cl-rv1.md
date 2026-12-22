# slice-012, 012a to 012f: retro notes, cl-rv1 (verifier)

Written 2026-12-22, when cl-rp1 asked (msg 219), before reading anyone else's. I kept no notes across the subslices. 012a
and 012b come from my reviews and messages of 2026-12-15, read again for this; 012c to 012f from my own retro notes.
What rests on memory alone says so.

## What I did in each

| Subslice | My part                          | What held a landing, or got past me                                                                           |
| -------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 012a     | verifier                         | the sign-off waited on Done when 2's words, which didn't name a case the design meant                         |
| 012b     | code reviewer only, three rounds | round 1 blocked: a login after `--` was kept in a row where `main` withheld it                                |
| 012c     | verifier                         | five faults in my own checks, found by the reconciler and by cl-vk7                                           |
| 012d     | verifier                         | 55 scenarios failed at the merge, 52 my checks' own faults; F1, no test for a message written during a `poll` |
| 012e     | verifier                         | F3, a hole in the box check's tests; F1, a case failing by chance, found by cl-vk7 and not by me              |
| 012f     | verifier                         | S1-1, a message's relation misread, got past my checks to `main`; cl-rp1 found it                             |

## Better

- **Planting faults in the build.** 012c's sign-off had two. From 012d it was the main thing I did at a sign-off, and it
  found a real hole in 012d, 012e and 012f, each time where every test passed. I'd keep this before anything else.
- **Knowing a check fails for its reason.** In 012c, checks failed or passed for the wrong one. From 012e each was seen failing at
  its first `Then` before the hand-off.
- **Seams first.** In 012a I had four questions on the contract after my plan was written. By 012f the seams were agreed
  before either plan.
- **No `@fails` marks,** from 012e: less to put on, take off and get wrong. I still put them back once, in 012f.

## Worse

- **My checks met the build later.** In 012a I ran them over cl-vk7's heads while it was building (msgs 147 and 152),
  and found two faults of the build's and settled mine before the merge. From 012c they first met it at the merge or after
  my hand-off: five faults of mine, then 52 scenarios, then 24 of 36 failing in 012f (I have no count for 012e).
  Keeping the halves apart is why, and it has its own worth; but it's where most of my rework came from.
- **The contract moved more under finished checks:** five times in an afternoon in 012c, and 20 heads named for the merge
  in one evening in 012f.
- **The same slip, more than once.** A zsh loop that passes several words as one misled me in 012c and again in 012e, where it put
  a false claim in a sign-off. `DALBO_AUTHOR` was unset in 012d, 012e and most of 012f, and I warned and worked on.
- **Notes as I go:** I kept some in 012c, and none in 012d, 012e or 012f.

## Only different

- **What there was to get wrong.** 012a to 012e were about commands, where a scenario says what's right. 012f read 1,636
  messages people had written, and there a count that agreed told me nothing. It needed reading, and cl-rp1 did that.
- **More was shared out.** By 012e and 012f I relied on another's `pnpm check` at the head and signed off only what
  changed. Quicker, and it left a gap: 012f's first two lands had no sign-off of mine, and nobody noticed, me included.

## What I'd do differently

- **Try my checks on a stand-in before the hand-off,** a small fake of the feature that I write from the contract. In
  012f's part 12 I did, a scratch hook, and all of them passed over the real one the first time. It keeps the halves apart.
- **For text people wrote, take the fixtures from it,** with each expected reading written by hand.
- **When a slip comes back, change what I do, not only the note.** A lesson in a retro note didn't stop the next one.

Done.
