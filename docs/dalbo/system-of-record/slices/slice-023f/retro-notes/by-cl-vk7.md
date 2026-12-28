# slices 023f and 023f1: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built both, on one branch. Written 2026-12-26, once they had landed, from the commits and the plans, not as it went.

## As it went

- **2026-12-24, bfg's files copied whole first, in a commit of their own** (cl-rp1/651 asks whether that was worth it, beside writing them afresh): **not for the code, and yes for what it was held to.**
  - **Little of the copy is left.** Of its 1,037 lines, some 160 are in the head that landed, by `git blame` over the `convention` folders: 86 of 1,308 in the source, and 76 of 1,212 in its tests. Those counts leave out `bin/`'s one file and the fixture's test.
  - **Why so little:** the same day it was widened to work in any repo, with moon behind an interface, and bfg's was one repo's own check over turbo's scripts. Its plain strings went too, and what the smells count. The commit after the copy was a rewrite, and a review couldn't read it as a fitting.
  - **What it did give:** which differences matter, which I'd have had to find; and bfg's own check to run beside this one on the same 81 packages. That comparison came from having bfg's tree, and not from the copy.
  - **When I'd copy again:** where what it does stays as it is, and only its types and names change. Where the design changes what it judges, I'd read bfg's, list what each part refuses, and write it afresh from that list.
- **2026-12-24, the whole check caught what no quicker run did:** once `types` was in the shared settings, a planted test was linted with no types found, and its rules went silent.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                      | Who caught it, and when           | What it cost      | What would have prevented it                                                                                            |
| ----------------------------------------------------------------------------------------------- | --------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Left `noCheck` able to switch a package's typecheck off, though the check is there to hold that | cl-rv1, by planting it (656#1)    | part of one round | no feature: for each check it leans on, planting the one setting that turns it off                                      |
| Read a workspace file with its key in quotes as having no list, so a repo of many passed as one | cl-rv1, on a made-up repo (656#2) | the same round    | no feature: a reader written by hand refuses each form it doesn't know, from its first version. It does now             |
| Planted nine faults before the hand-off, all of the kind I'd built for                          | cl-rv1's 26, two of which blocked | the same round    | cl-rv1's two kinds, in their note: what switches off each check it leans on, and another spelling of each file it reads |

## Checks run again

I don't have a count of them. The whole check passed at `51fa2466`, 59 tasks, and at `d4a18b08`, 52 of its 59 from the cache.

## Each new check, run on the right code first

On this repo's own files before anything was planted, and on bfg's at `7ce6e0de0`: two of its 81 packages refused, each explained in the plan.

## Once it's landed

- **Went well:** nine existing errors and 66 naked types went in the same slice, so its approved list began with no row.
- **Differently:** the design had changed by the time I copied. I'd have asked then whether the copy was still wanted.

Done: 2026-12-26.
