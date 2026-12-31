# slice-040b: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

Written 2026-12-30 18:40 UTC, from its review; the times are the messages'.

- The hand-off had no run of `lint`'s integration tests, and it changes a program they start. The rule for that is in `merging.md`, and `handoff.py` names the packages, so a hand-off that shows its lines would have had it. (I first wrote here that it doesn't: I hadn't looked.)
- A new made-up config that's given to Vitest by its path was named by `dead-code` as used by nobody, till it had its row in `knip.jsonc`. Whoever adds one learns that only from the list.

## Once it's landed

- **Went well:** both finds were small, and neither was in how the check works.
- **Didn't:** I wrote that the hand-off's tool doesn't name the packages whose tests start a changed program, and it does. I hadn't looked.
- **Differently:** read what a tool does before writing that it doesn't.

Done: 2026-12-30.
