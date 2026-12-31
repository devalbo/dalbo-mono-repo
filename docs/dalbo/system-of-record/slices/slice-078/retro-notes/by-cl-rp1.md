# slice-078: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I do the trial and write its page. **Begun 2026-12-31T14:57Z, before anything else of it.**

## Not as I expected or hoped

- **2026-12-31, installing with our packages moved:** expected an error; got exit 0 and a package with no program in it. An install that passes shows nothing: `--version` has to be run after it.
- **2026-12-31, `init`:** expected dalbo's own advice to work; its command is refused twice, for a store and then for a root. The guide's rule that advice is tried word for word wasn't kept here.
- **2026-12-31, an older Node:** expected `NODE_TOO_OLD`, as here; dalbo looks only in the repo's own `.nvmrc`, so a stranger is never told.

## As it went

- **2026-12-31, the whole repo allowed by one line:** pnpm's docs had it, and slice-002e1's plan had "pnpm takes no shorter name", from one form tried. Reading the docs first would have saved most of that plan's Design 3.
- **2026-12-31, GitHub's archive with no push:** a stand-in for its download server, for this trial alone, let the real address be used.
- **2026-12-31, our packages moved to `devDependencies`:** the check that a build's libraries agree would have passed with nothing to look at, since it found our packages by `dependencies`. A unit test of something else (`ownFolders`) failed, and I found it by looking for every place that reads that list. The `move` codemod had the same. slice-002e1's plan names neither.
- **2026-12-31, the trial's patch for the template:** it would have recorded a plan as from a file their repo hasn't. Found on writing it to land.
- **2026-12-31, a fault planted for the `move` codemod got through,** and so did my first test for it, with a package our table hasn't. Trying the fault again against the new test is what showed it.
- **2026-12-31, RUNS-06 failed in the second of my two whole runs of the scenarios, with the load near 50, and passed six times of six alone after.** Its stand-in waited for the log to be there, and not for a line in it. Shown by giving the old and the new an empty log. A wait for a file is a wait for what's in it.
- **2026-12-31, joining cl-vk7's half:** no clash, though it was made three commits behind mine. What it told me of my half was mended by then.
- **2026-12-31, cl-vk7's review found a line of the approved design that I hadn't built:** Design 8's refusal of a filled-in `archived.txt`. I built from the trial's patch, and didn't read the design's lines one by one against it as I ended. The README's two gaps were the same kind of miss.
- **2026-12-31, I sent the hand-off before polling:** cl-vk7's findings had been in for 16 minutes, so cl-rp1/1114 named a head already sent back.
- **2026-12-31, a commit's words said more than it held:** the script before it stopped at its first line, and the commands after it went on. `set -e` at the top would have stopped them.
- **2026-12-31, I committed the mends without the static checks,** which a step's commit is to have, and sent cl-vk7 that head. `starts-git` refused a word in it. It cost a head and a run.
- **2026-12-31, a run of the scenarios was at 53 minutes, and not 13, when I stopped it,** and four ran out of time. The computer was busy with other programs. Nothing told me: I looked when devalbo asked "are you done?".
- **2026-12-31, a test's title of mine said what my own trial had shown wrong:** that pnpm holds an install to `engines.node`. It warns. cl-vk7 saw it, and put it right.
- **2026-12-31, the guide run by its own blocks:** cheap, and worth being a test.

## Faults I found myself that no message has

none

## Joining the candidate

not yet

## My own mistakes

| What I did                                                                                 | Who caught it, and when  | What it cost        | What would have prevented it                             |
| ------------------------------------------------------------------------------------------ | ------------------------ | ------------------- | -------------------------------------------------------- |
| Moved the packages and left the lockfile as it was, so the build called itself uncommitted | me, minutes later        | one more install    | accepted: `git status` after each mend                   |
| Wrote in the guide that `NODE_TOO_OLD` means Node is too old for dalbo, from memory        | me, trying it on Node 24 | a row written twice | the guide's "advice tried word for word", for tables too |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

not yet
