---
description: Ask dalbo for something in your own words; the clanker works out the command, shows it, and runs it if it only reads
argument-hint: <what you want, in words or as a rough command>
---

devalbo asked: "$ARGUMENTS"

`/dalbo` runs a line exactly as it's typed. **This one goes by what's meant** (devalbo, 2026-12-23: "we might need /dalbo and
another slash command to handle the intention aspect"). devalbo is the reader, so what's printed is for a person.

1. **Work out the command** from the catalog, `docs/guide/commands.md` on `records`: `dalbo help` for what's built, the tree
   and "Unbuilt commands" for the rest. Never make up a command, a flag, a slice or an id. Nothing in the catalog fits: say
   so, give the nearest there is, and stop.
2. **Two readings that would answer differently:** where both only read, take the likelier and name the other in a line.
   Where either writes, ask which.
3. **Add what helps a person,** where the command has it, as `--show-grid`. Never a flag that changes what's true, or leaves
   something out, without saying so.
4. **It only reads: run it,** built or by hand, as `/dalbo` would (`.claude/commands/dalbo.md`, points 1 and 3).
5. **It writes: never run it.** Give the exact block to devalbo, as `/dalbo`'s point 2 has it, and say what it would change.
   Your own messaging writes are the one exception there, and here only when that's plainly what was asked.
   **`poll` marks messages seen and starts work,** so run it only where devalbo asked for a poll, never to answer a question
   about messages: `dalbo status` and `sliks receipts` answer those, and mark nothing.
6. **Open with the mapping, before anything else,** so what was asked and what it became are seen together (devalbo,
   2026-12-23: "the mapping between the user's request and the command itself should be very prominent"). Always this form:

   > **You asked:** what's **① next** on the **② roadmap**
   >
   > **I ran:** `dalbo` **②** `view roadmap` **①** `plan` **③** `--show-grid`
   >
   > - **① next** → `plan`
   > - **② roadmap** → `view roadmap`
   > - **③** _added, to be easier to read_ → `--show-grid`
   >
   > **To copy:** `dalbo view roadmap plan --show-grid`
   - **One mark for a pair,** the same beside their word, beside its part of the command, and on its arrow's line (devalbo,
     2026-12-23: "could we light up the user's words and mapped command arguments the same way somehow?"; then "arrow
     mapping is good, too... i wouldn't want to lose that"). Numbered in the order of their words, what's added last.
     **On trial:** devalbo is to try other marks before it's settled ("yeah, we'll want to try different options").
   - **The line to copy has no marks in it.**
   - **Their words as they wrote them,** the ones that decided something in bold, and the same words in bold below.
   - **Every part of the command has a line,** in the order of the marks. A part nobody asked for says `added`, and why.
   - **Words that became nothing get a line too,** → _not used_, and why, so a wish isn't dropped unseen.
   - **The verb says what happened:** `I ran`; `I did by hand`, for one dalbo doesn't have yet; `For you to run`, for a
     write, its block straight after; `Nothing fits`, with the nearest there is.
   - **A second reading** is the last line: _or did you mean_ `<the other line>`.
   - Then its output, as it is. Then anything of your own, said to be yours, and short.

7. **Log it** in `by-hand.md` as `/dalbo` does, only where it was done by hand: the words asked, and the line they became.
   Words asked often and matched by no command are how a new one is found.

**Examples**

| Asked                      | The line                                                              |
| -------------------------- | --------------------------------------------------------------------- |
| what's next on the roadmap | `dalbo view roadmap plan --show-grid`                                 |
| who has messages waiting   | `dalbo status`                                                        |
| what does cl-albo1 own     | `dalbo slices --owner cl-albo1`                                       |
| mark slice-031e landed     | a write: `dalbo slice set slice-031e --state landed-on-main …`, given |
