# slice-062g: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **2026-12-30, writing its scenarios:** expected the plan's table of what's said to be enough to write each line by; it doesn't say whether `WRITE_FINISHED` is on stdout, as every refusal is, nor whether a row has its short id, as `facts copy` prints it. Would have wanted one whole output for each row of the table.

## As it went

- **2026-12-30, about 02:21 UTC:** begun, in a folder of my own, `dalbo-mono-repo-rv1-062g`, on `slice-062g.verification`, from the plan and the two contracts. I began these notes after reading, not before.

- **2026-12-30, a poll as an interrupt:** scenarios committed on `slice-062g.verification` before their last run had ended. Left to do: read why each fails, mend, hand over to cl-vk7, cl-rp1 and cl-ops1.

- **2026-12-30T02:45Z:** the interrupt is over: handed over as cl-rv1/1095, at `c5e21231d98eef45ca8dbc83a222af4aadcf4d9a`.
- **The steps folder was at its 12 entries,** so a new subject meant moving three files that aren't this slice's. Expected to add files only.

## Faults I found myself that no message has

none

## Joining the candidate

- **2026-12-30T14:07:52Z:** joined, as `dd5ac87d`. Nothing was asked of me for it.
- **Three small mends went on `main` after it, for this slice** (`b21b774d`, `c461041d`, `da54615f`). None was in my scenarios.

## My own mistakes

| What I did                                | Who caught it, and when | What it cost | What would have prevented it                 |
| ----------------------------------------- | ----------------------- | ------------ | -------------------------------------------- |
| Began these notes after reading the plans | me, 2026-12-30          | nothing      | `slice start` making the file for each part? |

## Checks run again

none yet

## Each new check, run on the right code first

not yet: its build isn't done

**2026-12-30T13:56Z, after the review:** my scenarios killed a `sliks tx` with the stores whole but for that write, and never with a gap of another kind beside it, so cl-rp1's reading found a hang that they'd have passed. STOPPED-43 has it now, at `2d2e16a7366f3f58466a74ddd34436e7d562ff37`. No scenario of mine asked what a command does if it never ends: one that hangs outlives its scenario, so a step ends it after 30 s.

## Once it's landed

- **Went well:** scenarios for a stopped write were in hand before its build was done.
- **Didn't:** none of mine had a second fault beside the stopped write, and none asked what happens if a command never ends. cl-rp1 found that hang by reading.
- **Differently:** for each thing that can stop partway, one scenario with another gap beside it, and a limit on how long a step may wait, from the first.

Done: 2026-12-30.
