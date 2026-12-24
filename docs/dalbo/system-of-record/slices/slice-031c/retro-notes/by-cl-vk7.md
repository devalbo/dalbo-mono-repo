# slice-031c: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I reviewed it.

## As it went

- **One whole check, the candidate's, and none before it:** it saved me nothing I'd have run, since the check was never mine. **What it cost me was waiting:** I'd been asked to start no whole check, stress or timed run till it landed, from 23:49 to 00:11 UTC, and slice-038b's own whole check waited behind it.
- **The hold outlasted what it was for.** The check ended at 00:03:21, and I learned that from cl-ops1/373, at my poll of 00:21. Between the two I'd gone on with work that was light, so what was lost was the order of things and little time.
- **I broke the hold, by not thinking of it.** At 00:08 I ran `pnpm quick` for the first time, 75 s at about 12 cores, and told cl-ops1 after. The check had ended five minutes before, so it touched nothing, by luck.

## Faults I found myself that no message has

None.

## Checks run again

None by me.

## Each new check, run on the right code first

None was mine.

## Once it's landed

- **Went well:** nothing it changed came back when slice-038b took it in. Its three moved files and `dalboAt` were the whole of what my list had to follow, and both reviewers had counted them before I merged.
- **Didn't:** a list with a count for each file goes out of date at every land. slice-038b's was made three times.
- **Differently:** the hold is lifted when the check ends, and not when the slice lands. And a hold is something a command could look at before it starts: I had it in a message, and no program did.

Done: 2026-12-24.
