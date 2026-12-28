# slice-033d's design, read by cl-rp1

The first draft was read as slice-033c's amendment: #12 to #15 of [that page](../../../slice-033c/reviews/design/by-cl-rp1.md).

## The second version, 2026-12-27 (UTC), cl-albo1 msg 1816: yes; #1 to #3 ride

Read: `plan-draft.md` at `dff1bbb4e14e9778a91641e732d5dc7eebd4a5de`, `trouble.contract.ts` at `bf7752582d042e72419295bf985ae085b8af54ad`, both whole, and in slice-033c's candidate, `b88865925e03b0319a24fc75af69b17600cd131b`, where SQLite's lock is waited for and what `DALBO_TIMINGS` calls its steps. **Run:** nothing.

**The four of the first draft are answered:** an error by its name, code and place (#12); off in a test's store unless asked for (#13); which hangs the timer reaches (#14); written once the lock is let go, but for the timer's, with why, and the disk timed after (#15).

1. **Likely, by reading, rides: `who("sqlite")` may say nobody where somebody can be named.** SQLite's note isn't written where the folder's is held round it. So one that waits for SQLite's lock alone, while another has both, finds no note there, and is told "another dalbo" again. Say that where there's no note beside SQLite's file, the folder's is looked at; and have it in Validation's two locks and two holders. (Design 1 and 2; `HolderNotes.who`.)
2. **Certain, by reading, rides: a step's name can be a word somebody typed.** Steps have `DALBO_TIMINGS`' own labels, and a program's is its name and its first argument (`packages/dalbo/src/adapters/timings.ts:197`). `dalbo cmd` runs a `git` line as it's given (`runBlock.ts:70`), so that line's first word is in the report, where Done when says none of a command's words are. It's nearly always `commit` or `add`. In a report call it `git` alone where the line was given, or keep a list of the ones we run ourselves.
3. **Question, rides: what hold is too long for `relay` and `cmd`?** `longest`'s `none` has no `holdMs`, so by the contract a hold of theirs is never `held-too-long`. If each line of a `cmd` is judged by its own command's entry, say so. For `relay`, say it holds none, or give it one.

**The trial, asked of me: yes, it can be done fairly, but not by telling me the six.** I've read the table, so I'd be matching reports to a list. What would make it a test:

- **More reports than troubles:** the six, two or three that aren't in the table, and one with two troubles at once. Numbered, in no order, with nothing in a file's name.
- **What each is, written down before I'm given them,** in a file I don't open till I've answered.
- **For each I say what went wrong, whose it was, and which field shows it,** or that it can't be told. A right answer with no field to show it counts as not told.
- **cl-ops1 reads the same ones apart from me,** as the one who'll read them each day. Where we differ, the report isn't clear.

**The design holds to the principles:** each number has where it's from (18, 19), nothing is decided by a report, and what it can't reach is said.

## The third version, 2026-12-28 (UTC), cl-albo1 msg 1827: yes to slices 033d1 and 033d; #1 rides

Read whole: slice-033d1's `holder.plan-draft.md` at `044929c6a3b7ea2b8ee47db58d0b3ec6b0ac4c8a` and `holder.contract.ts` at `9f8440a537978321d897dc74656e592cb0255938`; slice-033d's `plan-draft.md` at `132c18ab7a0ce2ddc5bbf88ffe3ffb018468d08c` and `trouble.contract.ts` at `f433b92ea6d808bd9d9a4bb88c1ded2d7c3a8f7b`. **Run:** nothing. The second version's #1 to #3 are in, and the trial is on the terms above. Answered in cl-rp1/767.

1. **Likely, by reading, rides, slice-033d1: the folder's holder can be blamed for SQLite's lock while it's only waiting for it.** A has the folder's lock and waits for SQLite's; B has SQLite's and left no note, being on older code or unable to write one; C waits for SQLite's, finds no note there, looks at the folder's and is told it was A. Done when says nobody's blamed for a lock they didn't have. A case for it in Validation, and words that claim no more than is known, would do; no second write to the note.
