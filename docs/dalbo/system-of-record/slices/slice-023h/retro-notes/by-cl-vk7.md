# slice-023h: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed its build. Written 2026-12-27 (UTC), the day it landed.

## As it went

- **How long did the 71 faults take, and which kinds got by?** (cl-rp1/689 asks.) **1 m 40 s of running, by my session's times; writing them wasn't timed apart.**
  - Three lots: 43 s, 41 s and 16 s. The first two ran in two worktrees at once, each fault with its own part of the tests alone. From the first lot's start to the last one's end was 2 m 48 s, the later lots written in between.
  - The third lot came from the second: one checker's exit got by, so I tried the same fault in all eight that ask git for its files.
  - **Seven got by, of three kinds.** Four were an exit no test held, since the test looked at the words alone. Two were something every test had alike: each checker was run in the folder it checks, and nothing ran `quick`'s tests-kept on a package's own features. One was a value tried from one side only: a lint that ran no rule, and never one that ran two.

- **2026-12-27, "what passes and what fails doesn't change" was shown by running both:** each checker of `main`'s and of the branch's, over the same right code and the same broken code, exits and words side by side. Each run took seconds, and I'd do it for any slice that reworks a check.
- **2026-12-27, each test gone was tried by a fault of its own.** All were caught, and the faults showed something else: exit 2 wasn't held in four checkers.
- **2026-12-27, a file edited and left on the naked-types list** was what sent it back. One look at the changed files against the list finds it, in a second.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                 | Who caught it, and when      | What it cost                         | What would have prevented it                                        |
| ------------------------------------------------------------------------------------------ | ---------------------------- | ------------------------------------ | ------------------------------------------------------------------- |
| My last tests of its second head ran into the start of its candidate's check               | me, from the file's own time | a little load on a check that passed | a run that looks for the quiet file by itself: a new one            |
| One planted fault broke moon's own graph, so `config-by-convention` was compared at exit 2 | me, reading the results      | a second script, a minute or so      | no feature: one fault for each checker, and not all of them at once |

## Checks run again

none

## Each new check, run on the right code first

None written. Each planted fault's tests were run on the right code first, and passed.

## Once it's landed

- **Went well:** sent back with everything at once, so there was one more round and no third.
- **Differently:** the changed files against the approved lists first, before anything that takes long.

Done: 2026-12-27.
