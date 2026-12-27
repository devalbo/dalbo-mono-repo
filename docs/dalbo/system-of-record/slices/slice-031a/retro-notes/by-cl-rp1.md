# slice-031a: cl-rp1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

## As it went

- **2026-12-23, I approved a head that cl-vk7 sent back a minute before.** We reviewed it side by side, as asked. The fault that blocked was in `failedSteps.ts`, which I'd read, and missed; my review didn't name that file as read or not. It cost a second approval, a few minutes.
- **2026-12-23, two of us tried the same thing apart,** the store's permissions on `main` and on this build, and found the same fault, the link. cl-vk7 found the missing `-wal` too, which I also had, and I let both ride to the backlog. Mending them at once was cheaper.

## Faults I found myself that no message has

None.

## Checks run again

None of dalbo's.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** one comparison, `main` against the build in every state, answered cl-ops1's question outright, and ran again on the mended head in seconds.
- **Didn't:** I read `failedSteps.ts` without asking what it holds from the scenario before.
- **Differently:** for anything kept between steps or runs, ask what's in it at the very start.

Done: 2026-12-23.
