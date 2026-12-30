# slice-062h: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

My part: its scenarios, begun 2026-12-30T02:50Z, before its build.

## Not as I expected or hoped

- **2026-12-30T03:40Z:** the date in `STORE_TOO_OLD` was changed after the scenarios were written, 2026-12-13 to 2026-12-14. A refusal's words are held whole, so each such change is one here too: it reached me because the message had my name on it, and nothing else would have said so.
- **The same hour:** the slice was cut from slice-062g's code without its scenarios, which mine had been drafted on.

- **2026-12-30T02:48Z, looking for the plan:** expected it in `slices/slice-062h/`; that has `slice.md` alone, and the plan and contracts are in `slices/slice-062f/third/`, from before it was a slice of its own. A line in `slice.md` or a move would have saved the search.
- **2026-12-30, starting:** there's no branch to cut mine from until the slice is started, which waits for slice-062g's code. So the scenarios begin as a draft, and are run in a throwaway clone.

## As it went

- **2026-12-30T03:03Z:** seven questions on what's printed sent to cl-albo1 (msg 1014). The scenarios go on with my guess at each. All seven came back "as you have it" within two minutes (cl-albo1/2521): asking with my own answer beside each made that quick.
- **2026-12-30T03:11Z:** the second run, 41 of 41 failing as the slice isn't built, each reason read. The settled words are in, whole lines in a row, and the older scenarios are changed: MIGRATE-13, 14 and 19, INIT-02, and the usage. The draft is kept in `scenarios/draft.by-cl-rp1.patch.txt`, on `c5e21231d98eef45ca8dbc83a222af4aadcf4d9a`, till the slice has a branch.
- **To do on the branch:** `pnpm lists:today`, since a row can be lowered.

## Faults I found myself that no message has

None yet.

## Joining the candidate

Nothing asked. The scenarios were drafted on slice-062g's scenarios, which weren't in the branch that slice-062h was started from. One file clashed, `atOnceSteps.ts`, where both add a step at the end; mine alone is kept, and cl-rv1's comes with slice-062g.

## My own mistakes

- **2026-12-30T03:00Z, the scenarios' first run:** all 41 rows failed, as they should before the build, and several of them by me: my step files were listed before one that they import, so its steps were there twice; and an apostrophe in a value put into a setting was refused. "All fail" said nothing until each reason was read.
- **The same day:** the lint, the types and the counts were run on my step files only after that first run. They refused eight counts, so the files were written over again. Run first, they take a minute.
- **The same day:** I wrote a helper that makes an older Evolu database, and `evoluAuthor.ts` was there already, doing nearly the same. Mine is gone, and that one takes the letters of the rows to leave out.

- **2026-12-30T03:20Z, the control:** run on today's dalbo, my "no row has an old id" failed on a store that was brought up rightly. It searched all the text, and a `migrated` label's reason says the old id for good. 17 of the scenarios use it. It looks at ids and what refers to them now, and was seen to fail where one is left. Without a control run on code that's right, its builder would have met it as a fault of theirs.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:**
- **Didn't:**
- **Differently:**

Done: not yet.
