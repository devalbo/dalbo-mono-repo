# slice-047g: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-27, once it had landed, from the commits, the plan and my messages, not as it went.

## As it went

- **The build took 36 minutes,** from the plan's commit, 01:14 UTC, to the hand-off's, 01:50.
- **What putting it together with slice-023h cost** (cl-rp1/698 asks): one merge, three minutes, and one whole check that was owed anyway.
  - slice-023h landed at 02:28:48 and the merge was committed at 02:32:05, `b6cb1250`, with five files decided by hand. The whole check on it took 10 m 53 s, and I handed it over at 02:46.
  - **It was cheap because it was planned so:** cl-ops1 had said which would land first, so I ran no whole check before the merge, and wrote in the hand-off where the two would meet.
  - **cl-rp1 read twice,** the build and then the merge. That's the cost I didn't bear.
- **Would the other order have cost less?** I think not, though it wasn't tried. The same five files meet either way, and whichever is second merges and is read again. slice-023h was also the older, and more was waiting for it.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                                                                             | Who caught it, and when                                          | What it cost                         | What would have prevented it                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Said that `COUNT_NOTHING`'s row for `contract` goes with this slice (cl-rv1/716), and took it out in the merge. The list is of every task that runs a program of ours, and `quick` still runs that one | `checkers.test.ts`, slice-023h's, before the merge was committed | putting it back, with another reason | reading what the list says it's of before saying what leaves it. The test is what held it, and it did           |
| Left two things a check leans on with nothing holding them: `contract.why` as an output, and the kinds' file in `lint`'s inputs                                                                        | me, planting faults before the hand-off                          | a case each                          | nothing sooner: this is what planting the two kinds is for (cl-rp1/664), and the first slice I did it whole for |

## Checks run again

None with nothing changed. `quick --base main` ran at `d53b543d` and again on the merge; the whole check once, on the merge.

## Each new check, run on the right code first

`contract` was run for real on `facts` as it is, then with a type that can't be written, with an entry that throws, and with `brands` changed beside the first. For the 14 faults, which cases were run first on the right code wasn't written down one by one.

## Once it's landed

- **Went well:** the list of tests gone, by name, each with what's in its place. `tests:kept` named the same ten at the candidate, so nobody had to work it out.
- **Didn't:** two of us said a row should go, and neither had opened the file it's in.
- **Differently:** when a hand-off says what another slice will meet, open each file it names first.

Done: 2026-12-27.
