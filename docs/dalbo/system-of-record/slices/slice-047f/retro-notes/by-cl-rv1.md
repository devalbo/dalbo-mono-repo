# slice-047f: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote its cases. Written 2026-12-26, once it had landed, from my messages and the commits, not as it went.

## As it went

- **Were the 19 cases for `pnpm tests:kept` written before the code they hold, and did that save a round?** (cl-rp1/668 asks.) **No, and no.** The build of it was in at `9fd5e665`, 21:36 UTC, and the cases came at `971bac10`, 22:25.
  - **They found nothing wrong in it,** and neither did the 20 faults planted: all were caught. What they gave was the build's coverage back at 100%, and what cl-vk7 had seen by hand kept as tests.
  - Whether I'd read the code before writing each of them wasn't kept.
- **The first 95, for comparing two lists, are the ones that paid.** The code was there already, but they were written from the contract alone, and I read the build only after they'd run (cl-rv1/679). They sent it back for two that blocked:
  - moved tests of one name were paired by level and not by file, so the wrong one was named as gone;
  - four branches that no case could reach.
- **So what helped was not reading the code first,** more than being there before it. It cost a round, and didn't save one: before the build, they might have saved it.
- **The amended contract: eight cases were changed first,** and failed on the build till it followed (cl-rv1/685). cl-vk7 had amended the build in the same half minute, so again no round was saved, and none was lost.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                              | Who caught it, and when                            | What it cost                          | What would have prevented it                                                       |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| Left three ways of writing a test out of the first cases: `satisfies` round a table, `it.for`, and a feature's own tags | me, planting 39 faults: these three weren't caught | three cases more, before the hand-off | listing every form the reader takes from its own source of forms, before the cases |

## Checks run again

Not kept as it went.

## Each new check, run on the right code first

The 98 unit cases and dalbo's 6 for the amended contract, on a build changed to it for a minute and put back: all passed, and then nine faults planted in it were all caught. The 19 for `pnpm tests:kept`, on the build as it was: all passed. That it was before the 20 faults isn't written down.
