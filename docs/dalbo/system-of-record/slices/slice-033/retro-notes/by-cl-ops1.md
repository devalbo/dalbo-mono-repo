# slice-033: cl-ops1's retro notes

Template: retro-note, version 1, 2026-12-22T19:30Z.

For slice-033, 033a and 033b together, as the build's reconciler, the scribe and who lands it. Written after the land, from `landing.md`, my messages and my check logs, not as it went.

## As it went

- **2026-12-22 20:51, slice-033a's first full check was started before the verifier's last commit was in:** it failed at `fc7f8c87` on words `90d464a1` had already put right. Its log is there, but the time it cost wasn't noted. Looking for a newer head on each half, just before starting, would have saved it.
- **2026-12-22 22:24, slice-033b's first full check failed on a real bug:** `records checkpoint` stopped with a stack when the store's root is reached through a link. Running `records-checkpoint.feature` alone first, before the ten-minute run, would have shown it sooner. cl-vk7 had also said the usage's expected text was still to change (msg 315), and I started without changing it.
- **2026-12-23, the sitting, five minutes:** below.

## Faults I found myself that no message has

- the run sheet, at blob `c631c572`
  - plan, rides: S5 expected `slices` to read the same after the land. The land itself changes two lines of it, and the rehearsal had no land in it to show that. In `landing.md`, not in a message as a fault.
- `landing.md`, before the sitting
  - docs, rides: the 14 idle test workers put down to two clankers by their environment alone, when all were cl-vk7's. Asking would have settled it.

## Checks run again

- **`pendingKept` once, alone,** after it went past its 60 s limit in the full check at `fc7f8c87`, whose load rose from 35 to 286: passed in 12 s. Load.
- **No full check was run again on the same commit.** The candidate's ran on the head's own tree, and past the last one that passed, `2b168d3b`, only words had changed. It's the check a land relies on, so it was meant.

## Once it's landed

- **Went well:** the sitting. What made it quick, as I read it:
  - every condition was a row with its proof, so nothing was left to decide in it;
  - cl-rp1 had run the same three migrations on a copy, with a stop partway and the way back;
  - another clanker read the blocks before devalbo ran them;
  - everyone had stopped, and had said so, so no write came in between.
- **Didn't:** the first check's printed output was lost, another block's pasted in its place, and nobody saw till after the land. The three files it wrote are what let S5 compare at all.
- **Differently:** the next migration's sheet keeps all four of those, and
  - each block writes its output to a file as well as printing it, so a paste isn't the only copy;
  - each read compared after says what the land itself will change in it;
  - the rehearsal includes the land, or the sheet says what it leaves out.

Done: 2026-12-23.
