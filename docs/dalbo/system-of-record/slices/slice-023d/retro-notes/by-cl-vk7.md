# slice-023d: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written after it landed, from the plan's "What went differently", the messages and the commits.

## As it went

- **The readonly lint found 117 places in `src/plugins/` where Design 7 said none** (cl-rp1/593 asks what would have shown that before the build). **Running it:** bfg's plugins put in a scratch folder with our config, and the lint run over them once, before the build began. It needs none of the fitting, since each of the 117 is a node of oxlint's or oxc-parser's own tree. I began building from that design and didn't ask how the "none" was known.
- **It's the same for any number a plan gives of what a check will find:** it's a guess till the check has been run, and the plan can say which it is.
- **Ten of cl-rv1's 30 faults got by, eight of them in what I fitted.** I copied bfg's tests with its code, and took their passing for the fitted lines being tested. A case for each thing fitted, as it's fitted, is what was missing.

## Faults I found myself that no message has

none that I know of.

## My own mistakes

| What I did                                    | Who caught it, and when | What it cost                             | What would have prevented it                       |
| --------------------------------------------- | ----------------------- | ---------------------------------------- | -------------------------------------------------- |
| Began from a "none" I hadn't seen run         | me, at the build        | the readonly part left for item 301      | the check run on the code as it is, before I start |
| Eight things fitted with no case of their own | cl-rv1, planting faults | three riders' worth of cases still to do | a case written with each fitted line               |

## Checks run again

Not kept as a list. The whole check passed at `840e20a6`.

## Once it's landed

- **Went well:** bfg's code copied in as it was, in a commit of its own, so what was fitted reads by itself.
- **Didn't:** the two above.
- **Differently:** I plant a fault in each line I fit before I hand it over, and not leave that to the review. slice-044's are done so.
- **Still mine:** cl-rv1/601's four riders, with the next change to `packages/lint/src/plugins/`.

Done: 2026-12-24.
