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

- **2026-12-30T15:40Z, 22 of the scenarios failed on the built code (cl-rv1/1145),** each by what it set up or expected, and none by the code. Most came of three things that I hadn't asked: whose rows Evolu can take, since a scenario with old rows needs their authors to have written before; what `DALBO_STORE` says when it names the last one; and how a refusal gives its command where the shell says who's running.
- **The same hour:** `no store was changed` compared every file beside the store's, so an empty `-wal`, which SQLite makes when a file is only read, counted as a change. My control had no refused run in it, so it never came up.
- **The same hour:** I took it that `facts copy` makes its runner an Evolu database. With nothing to copy it makes none, and says `nothing to copy`. Found by running it.

- **2026-12-30, after cl-vk7's review (1019):** my scenarios have a store that's lost, and a run that's stopped and finished by somebody else, but never the two together, and that's where the fault was. cl-vk7 found it by running the real program. The plan names each by itself, and I wrote a scenario for each thing it names. What I'd do next time: list the ways a run can be interrupted beside the ways a store can be found, and look at each pair before writing. MIGRATE-57 is cl-vk7's, in my steps' words, and is right as it is.

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** it landed on 2026-12-30, and I read the new version right in each folder I work in.
- **Didn't:** my scenarios left two gaps, and cl-vk7 found both: a lost store and a run that's stopped, together; and a kill as SQLite's migration is committed. That one's test came after the landing, and dalbo was right there.
- **Differently:** for a command that can be stopped partway, write out each pair of what can go wrong, and each place that commits, before the first scenario.

Done: 2026-12-30.
