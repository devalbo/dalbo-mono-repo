# slice-038a: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I built it.

## As it went

- **2026-12-23, the reader was held against moon on right files alone.** At my first commit I compared `dev-checks.json` with `moon query tasks`, all 16 checks the same, and took that for the reader being right. Every fault after was in a file written another way, and that I tried by the forms I could think of, as both reviewers did. It cost two hand-offs sent back and two whole checks more, 10 m 59 s and 11 m 35 s, and a third stopped in its 2nd minute.
- **What it took to hold it against moon properly: about 60 lines of script, a scratch one, written and run in the few minutes between the second review and its mend.** It changes each line of moon's files in up to 17 ways, one at a time. Where the reader says nothing, it writes the file, asks moon what runs where, and names each that differs.
- **Could it have been done at the first head? Yes.** It needs the reader and `moon query tasks`, and I had both by the first commit. What I hadn't was the thought: I asked "is it right?", and not "when would it be wrong with nothing said?".
- **A tag lost, where the package's own entry only adds inputs,** I found before the first commit, by taking the tag off and asking moon. So asking moon about a changed file had already worked once, and I didn't go on to the rest.

## Faults I found myself that no message has

None: both are in cl-vk7/381 and 383.

## Checks run again

None with nothing changed. `pnpm check:all` was started five times: three passed, and two were stopped by me, after 4 m 4 s and in the 2nd minute, as a reviewer's finding had moved the head to check.

## Each new check, run on the right code first

The cases were cl-rv1's. Mine, for each form refused, passed on the files as they are; how long that took wasn't kept.

## Once it's landed

- **Went well:** two reviewers at once, and cases written before the build. Refusing any line that isn't in a known form ended the guessing: slice-031g met it the same day, with `deps:` and `outputs:`, and each was a word to look at and add.
- **Didn't:** I started a whole check twice while a review's answer was still on its way, and both had to be stopped.
- **Differently:** a check that reads what another tool reads is held against that tool, on files changed by a script, before its first hand-off. And the script is kept: this one was scratch, so the next change to the reader has nothing to be tried by. `moonForms.ts` holds the forms, but nothing asks moon again when moon is upgraded.

Done: 2026-12-23.
