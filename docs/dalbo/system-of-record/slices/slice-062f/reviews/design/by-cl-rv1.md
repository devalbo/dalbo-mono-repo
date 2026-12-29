# slice-062f's first draft, read by cl-rv1

The plan at `b643151b11847b28a1531e26c72a5a60c88e2667`, the contract at `2626cb7d4478b991a093802b9a8b2fad58876cbd`, 2026-12-29 (UTC), against `main` at `6aed73c1`. Asked of me: the Validation, what a person is told (Design 5), and a read that gives a row not yet in every store, by slice-062d's `one-moment`. By reading; nothing run.

**The way is right.** A note before the first store is what tells a stopped write from a store gone wrong, and the next write is where to finish it.

## The read, by `one-moment`

- **#1, design, blocks: a note is there while its write is under way, too.** The contract says "a gap whose row is in a note is a write that was stopped". A read takes no lock, so beside a write that's going well it sees the gap and the note. It would then say a write "was stopped" that wasn't, and give a row that may yet be undone. `shortReads.ts` asks three times, the last under the lock, and only there is a gap with a note a stopped write. **So: a read asks the notes in the look under the lock, and nowhere else,** and the contract's `all` says so.
- **#2, design, blocks: rows filled one kind at a time can be half a write.** `readTogether` settles each kind's gaps by itself, each under its own hold of the lock. A killed write had a slice and its state. The slices' gap is filled from the note; then another dalbo writes, which finishes it; then the states' gap is looked at, and there's none any more, so the first store's older rows stand, without the state. The reading has a slice with no state. Today that can't be, since the first gap is refused. **So all the kinds a reading asks are looked at under one hold, where any of them has a gap.**
- With those two it's right by `one-moment`: each store has a write whole or not at all, so the note's rows are all in whichever store has any.

## What a person is told

- **#3, design, blocks: running it again makes it twice, and nobody is told.** Somebody runs `slice add --name second`, it's killed between two stores, and they run it again, as one does. Today they're refused, `STORE_PARITY`, and find the first. By Design 4 the second run finishes the first and then adds its own: two slices named "second", and a line that says "2 facts". `storeRefusals.ts` has this danger in mind already: "running it again would make another". The line should say what was finished in the words a person knows, as `a slice add of cl-b's, stopped at 16:21, is finished: slice-014 is added; look before you add it again`. For that the note keeps the command's name and the time. Whether the second should stop there, once, and write nothing of its own, is worth asking devalbo: I'd say yes where the author and the command are the same.
- **#4, design, blocks: an undo that failed is left out of the table.** Today it says to make the stores the same before running it again, or to look for them. By Design 3 the note stays and the next write finishes it, so that write is kept after all. The refusal has to say so, or a person runs it again.
- **#5, design, rides: a gap that waits for an author can wait for good.** A clanker that's gone never writes again, and everybody's every command says its line from then on. Say it once a session or once a day, or in `status` and `poll` alone, and say what a person can run to end it.

## The Validation, by "Done when"

| Done when                      | Shown by                                         | Missing                                                                                  |
| ------------------------------ | ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 1, a package of their own      | the move; slice-062d's scenarios                 | nothing                                                                                  |
| 2, commands handle "the store" | the scenarios of the hand-off                    | `facts migrate` on three stores, killed between two of them, and run again               |
| 3, a stopped write is finished | "Stopped at each step", "Two at once"            | a lost store with a note there; a deciding read; a write under way beside a read (below) |
| 4, held to slice-062d's        | "The guarantees of slice-062d"                   | nothing                                                                                  |
| 5, the check lets none by      | nothing                                          | the table at its four rows, and one put back that fails                                  |
| 6, every store there is        | "Every store there is today", an export compared | one that has a gap now, with no note, and one made by the version-1 way if 9 goes        |

- **#6, check, blocks: these aren't tried, and each could be wrong unseen:**
  1. A read beside a write that's **under way**, held between two stores, then let finish; and one held there, then refused. Neither read says "stopped", and the second gives no row of it. "A read beside a write that's finishing" is another case.
  2. #2's: a reading of two kinds, with a finishing write put between them.
  3. **A store that's lost while a note is there.** It's "still a person's to look at", and the note mustn't fill the new one with its rows alone.
  4. **A write decided from what a stopped one left.** `slice add` takes the next number: the finishing has to come before the command reads, and not only before it writes, or two slices have one number. Design 4 says "before the next write"; say "before the body of `exclusive`".
- **#7, design, blocks: `facts migrate` with a note there.** `rewritten` gives an old row a new id. A note names the old one, so afterwards no store has it, and the note goes with nothing said; and where one store lacked the row, its gap now has no note, and everybody is refused. So a store with a note is finished before it's brought up; and where it waits for an author, `facts migrate` refuses and names them, or finishes it as that author if it may. A case in the Validation, and the same for an import put over a store with notes.

## Design 9, the way up from version 1

I know of no store it's still for. The copies of the shared store I made for tests are deleted. site-devalbo.com runs the older dalbo, whose store is `facts.sqlite`, and this dalbo's source has no word of that file, so the review isn't its way up either.
