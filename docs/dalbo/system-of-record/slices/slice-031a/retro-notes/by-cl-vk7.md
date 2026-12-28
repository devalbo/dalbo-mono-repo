# slice-031a: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I reviewed it, at `8cf330d7` and `7e857372`; I built none of it.

## As it went

- **2026-12-23, a failed step showed the scenario before's command:** found by reading `failedSteps.ts` and asking what's in the list at a scenario's first step, then tried with two scenarios. Its own tests ran one scenario each, so none could meet it. **What would have shown it sooner:** for anything kept between scenarios, a test of two in a row.
- **2026-12-23, the store's permissions, by a table of stores run on this head and on `main`:** `main` beside it is what told a crash that was there before from one that's new, and showed a linked store that works on `main` refused here. Running the new code alone wouldn't have.
- **2026-12-23, my first writes to the scratch stores were typed wrong:** `slice add one`, where it takes `--name`, so they were done again. Small; the command's help first would have saved it.

## Faults I found myself that no message has

none: all four are in msg 322.

## Checks run again

None with nothing changed. At `7e857372` I ran again what I had run at `8cf330d7`, since the code had changed. How long each took wasn't kept.

## Each new check, run on the right code first

None written: what I tried was by hand, on scratch stores.

## Once it's landed

- **Went well:** cl-rp1 and I each tried the permissions, and still found different things, so the two readings weren't the same one twice. All four findings, the three riders too, were fixed in one commit, so one full check served for them.
- **Didn't:** I ran none of the planted faults again, and planted none of my own; the review says so. That each is caught rests on cl-rv1's run alone.
- **Differently:** in a review, plant one fault of my own where the slice's promise is that faults are caught.

Done: 2026-12-23.
