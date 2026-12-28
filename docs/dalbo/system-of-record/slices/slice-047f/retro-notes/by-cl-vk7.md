# slice-047f: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-26, after it landed, from my messages and the commits, not as it went.

## As it went

- **Were cl-rv1's 19 cases written before the code they hold, and did that save a round?** (cl-rp1/667 asks.) **No, after it, and I can't show that they saved one.**
  - `pnpm tests:kept` was built at `9fd5e665`, 21:36 UTC, and its cases were asked for on that head. My message listed what I'd seen by hand and thought worth a case, so they weren't by the contract alone either.
  - No code changed for them: all passed as they came, and the 20 faults planted were all caught. They hold the command from here on, and coverage failed without them.
  - cl-rp1's review found two things after them: a record made with something uncommitted, and a `quick` that couldn't look kept as right. Neither was in the contract or my list, so no case asked.
- **The first lot did find something.** Those for the comparison were written by the contract, though after its code too. They found three things: a wrong file named when tests are paired, four branches nothing reached, and a plain string by another name. All were mended before any review.
- **So what helped was a second reader of the contract,** more than which came first. Where I'd said what to test, nothing new was found.
- **2026-12-26, the design changed under the cases:** `quick` was to fail on fewer, and then only to say so. Eight cases had to be changed, and cl-rv1's message and mine about it crossed.
- **2026-12-26, two slices in the same files:** it waited for slice-047c, then met slice-031h2 in four files.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                  | Who caught it, and when                                 | What it cost                              | What would have prevented it                                             |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| Let a record be kept for good with something uncommitted, under a commit that hasn't got it | cl-rp1, in review                                       | a change after the yes, and it read again | no feature: asking, of each thing kept for good, what makes it false     |
| Kept a `quick` that couldn't look as one that went right                                    | cl-rp1, in review                                       | the same change                           | the same                                                                 |
| Merged slice-031h2 without running its case that runs the real `quick` in a made-up repo    | that case, in my `pnpm check`, before the head was sent | one whole check, 8 minutes, run again     | after a merge, running first the other slice's tests of what both change |
| Left the first version of the contract in `docs/` on the branch, after it was amended       | me, at the hand-off                                     | a commit                                  | no feature that I know of: the copy is made by hand                      |

## Checks run again

`pnpm check`, once, for the third row above.

## Each new check, run on the right code first

`quick`'s naming of tests was run on this branch against `main` first, 90 added and none gone. The planted faults were cl-rv1's.

## Once it's landed

- **Went well:** the comparison was one piece that both commands use, so the second was mostly reading and writing files.
- **Differently:** I'd ask for the cases of a command by its contract and page before I build it, and keep my own list of what to test till they're in.

Done: 2026-12-26.
