# slice-033c: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote its checks and joined the halves. Written 2026-12-28 (UTC), after it landed, from my messages, the commits and `verification.md`, not as it went.

## As it went

- **2026-12-27, STRESS-06's 9.0 s try took most of an afternoon and isn't explained.** I said the disk (674), then not the disk (676), then perhaps the disk (679). What was kept of a try was the ten commands' sum, so each guess took more tries. Each hold's parts, kept by the try itself, would have settled it. They're in slice-033d.
- **2026-12-27, going back was tried before devalbo was asked to land it with a box open.** Reverting the merge alone would have refused every write. That took a throwaway store and one trial, and it's what made the question answerable.
- **2026-12-27, five planted faults were left for last** (V13, V21, V27, V28, V32). All were caught, but two of them by other tests than the ones I'd named.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                               | Who caught it, and when                                      | What it cost                                                                             | What would have prevented it                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Ran four programs that wrote to the disk on purpose, beside the candidate's check, having looked only for the quiet file | cl-ops1, by two tests out of time; I found that it was mine  | very likely the candidate's first check, and slice-055d's run; and devalbo's time asking | telling cl-ops1 before a run that loads the computer on purpose, which I do now. A feature: the shared record could take one |
| Didn't run `naked-left.py` on the joined head, though the reconciler is who should                                       | the script, when it was run on the branch, after my sign-off | a second and a third head, after `58ec2a89` was signed off                               | it in `pnpm check`; devalbo has said it's to be held by us and not by a check, so: my list for a joined head                 |
| Named the disk as the cause of the slow try before I'd timed a write                                                     | me, when a write timed beside it stayed at 5 ms              | a wrong lead for three others to read                                                    | slice-033d's reports; and saying "a guess" where it's one                                                                    |

## Checks run again

STRESS-06, many times, by seed and by build turn about: its record is in `verification.md`. For the rest, not kept.

## Each new check, run on the right code first

Each planted fault's test passed on the right code first. How long those runs took wasn't kept.

## Once it's landed

- **Went well:** the plan named each test that went, with its reason. The slice did what it was for: nobody was refused in 40 tries.
- **Didn't:** a gate of 8 s was set on a number nobody could take apart when it was missed.
- **Differently:** a check with a time limit says what the time went on, from its first version. And nothing that loads the computer runs before cl-ops1 knows.

Done: 2026-12-28.
