# slice-031b: cl-rv1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I reviewed the build. Written after the land, from my messages and my own transcript's times, not kept as it went.

## As it went

- **2026-12-23, 11:56 to 12:16, the review.** Twenty minutes from the poll to the findings sent, with two other polls answered inside it. The scenarios ran behind it all the while.
- **2026-12-23, the hole in the fences was found by planting a deeper path:** `node:fs/promises`. It took under a minute to find and 6 seconds of lint to show in every place, on the build, on `main` and on a fix.
- **2026-12-23, my list had holes too.** I signed off with 32 imports refused, and cl-rp1 then found two more kinds let by: Node by its bare name, and a package's own tests by path. I'd tried neither. A list one of us makes up holds what that one thought of. The table of all three lists, as a test, is what I'd have asked for in the contract, and I read that contract and didn't.
- **2026-12-23, one planted fault was caught by nothing:** a checkpoint's page maker told it holds no rows. Following it took 3 and a half minutes, most of what the faults took to run. It was worth it: the test it led to is the only one that sees it.

## Faults I found myself that no message has

None in the build. One of mine, put right before it was sent: my first count of the planted faults was 20, 18 of them caught by unit tests. It was 19, and 17.

## Checks run again

- **The page scenarios, twice in one scratch copy,** with the fault and without, since I'd run them with it first and couldn't yet say the copy was sound. 52 seconds.
- **The imports and the two page faults, planted again** at `3fd6aa31`: the head had changed, so not a run again for nothing. 12 seconds.

## Each new check, run on the right code first

What my planted faults and imports took, waiting for the machine, not my own reading or writing:

| What                                                                   | Took                       | On the right code first                                                                                                 |
| ---------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The 19 faults                                                          | under 3 and a half minutes | Yes for the unit tests: every package's passed at that head at 11:58, 47 seconds with the static checks                 |
| The one nothing caught, followed through the other suites              | 3 min 24 s                 | **No.** The page scenarios ran with the fault first, in a scratch copy, and without it only after                       |
| The imports, at `5ac8477f`                                             | about 40 s, three runs     | Not said at the time: the lint over the whole repo passed, but I planted none that should be let by until the second go |
| 32 refused and 4 let by, with the two page faults again, at `3fd6aa31` | 12 s                       | Yes: `store-json`'s 227 passed with neither fault                                                                       |

The 3 and a half minutes for the 19 is an upper bound: the second of its two runs, 2 min 56 s, also had dalbo's integration, property and seams tests in it.

**So the right code first cost next to nothing here,** as the runs I'd have done anyway were most of it.

## Once it's landed

- **Went well:** faults planted in the slice's new code, and not only in what it promised, found the one gap in the tests. Sorting the 683 changed files into moves and changes first left only the changes to read.
- **Didn't:** the lint's fences were taken on each of our lists, one after another, and each found what the last had missed. I also ran a fault in a copy before I knew the copy was sound.
- **Differently:** where a contract says a thing is refused, ask in the contract for the table of what's refused and what's let by, as a test. And in a scratch copy, the tests without the fault come first, always.

Done: 2026-12-23.
