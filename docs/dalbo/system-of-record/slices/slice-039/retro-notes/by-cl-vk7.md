# slice-039: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I read its scenarios before the build, and planted faults in it after. cl-rv1 built it.

## As it went

- **2026-12-24, 44 faults planted at `ed90c898`:** 37 caught by the unit tests, 3 more by its scenarios, 4 by nothing, the code right in each. The four have cases (cl-vk7/429#1).
- **2026-12-24, how I tried them cost more than it had to:** I first ran every scenario for each fault, 224 s each on a busy machine, and had to stop it. The unit tests first, and then only the scenarios aimed at what got by, on one pair of stores, was a small part of that.
- **2026-12-24, 429#3 went nowhere because of how I wrote it:** a half that was never added, at the left under `--all` and not under its slice. I sent it as "yours to take or leave", and by reading alone. Left, it had no home. Tried since, on `main` at `74aafa2e`: it's so, in a unit test, `slice-001.implementation` with a state and no `sliceAdded` row. **No slice in the store shows it:** all 45 halves there were added, and are set in. `parentIn`, in `pages/slices.ts`, already finds the parent by the id.
- **2026-12-24, two that rode were late to cl-rv1:** they began the clearing before 429 was polled, so its four cases and the README's sentence went to slice-043.

## Faults I found myself that no message has

None.

## Checks run again

None with nothing changed.

## Each new check, run on the right code first

The four cases passed on the right code first, then each on its fault. How long wasn't kept.

## Once it's landed

- **Went well:** scenarios written and read before the build, and 40 of 44 faults caught.
- **Didn't:** a finding with no home.
- **Differently:** a finding that rides names where it goes if it's left: a backlog item, or nowhere, and said so.

Done: 2026-12-24.
