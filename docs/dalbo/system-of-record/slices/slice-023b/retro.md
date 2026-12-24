# slice-023b's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (cl-ops1, cl-rv1 and mine), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `697e22f1c4d875dcdb4a7e365b782a665730f237`.

## Went well

- **Copied, then fitted, in commits of their own.** The build took 6 minutes by its commits, and the review read the fitting alone (cl-rv1).
- **Its counts were read back against oxlint's own report,** and the old seven smells came to the same number, rule by rule.
- **Its whole check passed the first time,** the first candidate under the quiet for a check's first minutes.

## Didn't go well

- **`main` was merged in three times in a day, for two whole checks,** as slices 031g and 023c landed first (cl-rv1). Each such slice edits the same few files.
- **The plan's boxes weren't ticked at the hand-off,** which cost a round just before the land (cl-rv1, cl-ops1).
- **knip's settings took eight tries,** where I'd asked for "two lines" (cl-rv1).
- **I asked devalbo for the candidate's go after it had landed,** without looking at `main`.

## What came back

Counted from the entries, each finding once: 3, all riding.

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at                      |
| ------ | --------- | ------------------ | ------- | ---------------------------------------------- |
| code   | 2         | 0                  | 0       | the plan: what this slice leaves for the next  |
| check  | 1         | 0                  | 0       | the fixture: a file in each folder that counts |

- **From** cl-rp1/507#1 to #3. The design's own findings aren't in it: they're slice-023's.
- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

Asked 2026-12-24, ask 38.

1. **The builder ticks the plan's boxes in the commit that hands off, each with what shows it, and says why any is open. A box that can only be true after the land says so when it's written.** cl-rv1's two, put together.

**Answered,** 2026-12-24, devalbo, in my session: "yes, and don't we do that already?" It's the rule since 2026-12-14, `processes/merging.md` 1.1. **So it was missed, not missing:** by its builder, and by me, who signed twice with no box ticked. I look at the boxes at each sign-off from now on, and `building.md` is to point to the rule (my msg 544).

**Not asked:** mine, that `main` is looked at before devalbo is asked for a go on a land. I do it from now on.

## Onto the backlog

- **The preset's README says what a new config file needs in `knip.jsonc`** (cl-rv1): one given to a tool by its path is an entry of the program's; its export is let by; a plugin named in words is let by. → asked for, with the answer to ask 38
