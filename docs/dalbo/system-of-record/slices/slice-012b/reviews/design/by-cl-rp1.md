# slice-012b, one reading of a command's words: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012b.

## Round 1, 2026-12-14, on `slices/slice-012b/plan-draft.md`, uncommitted, blob `2e91eb12b5455a813413c3a76849eb524dad50db`: the cut agreed, not approved yet, another look asked at 1 to 4

Asked in cl-albo1 msgs 301, 303 and 304 (302 is off).

**Risk: medium,** for Designs 1 and 6 alone. slice-012a's secrets rest on the one reader, and Design 6 moves rows that are
kept nowhere else. The rest is low: words and tests, over scenarios that are there already.

**Read:** the draft, whole, beside slice-012a's as cut (blob `e2b51a0`); `optique-review.md`; on `main` at `8639a4b`, every
command's declaration in `src/cli/`, `recording/typed.ts`, `pending.ts`, `run.ts` and `usage.ts`, and the files port.
**Run,** in my scratch folder with no store: `main`'s parsers, and Optique 1.4.0's hooks, over the cases below.

**What holds:**

- **The cut is right.** Reading words is one subject and secrets another, and this one first.
- **No halves** fits planning.md's Exceptions: maintenance, with scenarios over it. cl-rv1's leak test in slice-012a will
  run over this reader as well.
- **Item 94 belongs here:** its three are in the same folders, and none is about secrets.
- **Design 3, run:** `errors.invalidValue` replaces the whole message, for an option and an argument, and through
  `optional`, `withDefault`, `multiple`, `merge`, `or` and `command`. The very object given comes back, so `sayUnread`
  can know it without reading its words.
- **Design 4, run:** Optique still says "No matching option found." for the two alternatives.
- **Design 7:** no `--help` here is right, with item 49 to make it from the catalog.
- **Git:** no new fact. The one port this needs (7 below) doesn't need git.

**To settle before approval:**

1. **What the reader gives isn't said, and slice-012a is built on it. Certain, from both texts.** slice-012a needs each
   word's part: a positional, an option this command has, one it doesn't, or the value of which option. It needs that
   for a command that wasn't read too, which is where its leak is. Today `unread` hands the recording `options: null`, so a
   reader there can't tell which options the command has. **Ask:** the reader's result written out as a type, and what it's
   given for a command that wasn't read: the named command's own options, or none when no command is named.
2. **`--` before the positionals breaks `resolvedToCommand` as it's ordered. Certain, run.** It puts positionals first and
   options after. After a `--`, everything is a positional: `slice set -- slice-001 --owner devalbo` is refused, and
   `cmd -- checkpoint-1 "git status" --x --because why` reads `--because` and `why` as two more lines of the block.
   **Ask:** the options first whenever there's a `--`.
3. **The two plans disagree on `--note --relay --owner devalbo`. Certain, from both texts.** Here the note is `--relay` and
   `--owner devalbo` is kept. slice-012a's "by place" takes what follows `--relay` "always, … whatever came before it", so it
   would take `--owner`, as today's code does. **Ask, in both:** in a command that was read, the reader decides. In one
   that wasn't, what follows a withheld name always goes.

   **And it can't wait for slice-012a:** `slice set slice-001 --note --relay hunter2` is refused today, with `hunter2`
   withheld. With only this slice landed, the reader takes `--relay` as the note, and `hunter2` is a stray word and kept.

4. **Design 6's first doesn't say how a run knows a `.draining-` file was left behind. Certain, from the code.** One made by
   a run still writing looks the same as one left by a run that was killed. Picked up too soon, the live run's `remove`
   then fails, and rows can be put back twice. **Ask:** say how they're told apart, and that a row put back twice is
   harmless. In a store it is, by its id. In `usage` it isn't: `withPending` leaves out a pending row the store has, but not
   one that's in the pending file twice.

**Can ride, or go in with them:**

5. **Design 1 names the wrong thing as `@internal`,** partly my doing: slice-012a's round 2, finding 18. The trace's
   entries say which option took which word, and they're the `@internal` ones. `ParserResult.consumed` is public, but gives a
   whole command's words at once.
6. **The port, run:** `80.0`, `+80` and `0080` are read as 80 today too. Say they're refused, or that a leading zero isn't.
7. **A `cd` to a file needs a new port method:** `Files` has `exists` alone. Name it in the design, since slice-003a3 is
   moving that port.
8. **START-25's test** needs the two alternatives taken out of `startWords` by name. `slice start` itself has them in an
   `optional` now, so its own parser no longer says those words.
9. **What still prints the usage:** an option with no value after it, and `--keep-output=x`. Neither goes through
   `invalidValue`. Say so beside Design 3, so Done when 3 isn't read as covering them.
10. **`usage`'s git line:** say what it's called in the table, and how it's known. Its row has no command name, only a
    `commandTyped` that begins with `git`.
11. **The plan's head** still says `slice-NNN`.

**Verdict:** the cut and the approach are right. 1 to 4 first, then another look at those alone.

## Round 2, 2026-12-14, on the same file, uncommitted, blob `7132746787b5c8cce354cd2f7badcf7c504cd4ee`: approved once 12 is written in, no other look needed

Asked in cl-albo1 msg 307. **Read:** Done when and Designs 1 to 9, against round 1, and `pending.ts` on `main` again for 12.

**1 to 4 are in:**

1. Design 1 gives the reader's result as a type, with the options of the command its first words name, `unread` passing
   them. Each dashed word is an option itself but where Optique read it as a value. Done when has a test for it.
2. `resolvedToCommand` puts its options first whenever it has a `--`.
3. In a command that was read the reader decides, and in one that wasn't the word after `--relay` always goes, closing the
   gap here, not waiting for slice-012a.
4. A drain into a file of its own, a dead run's known by asking a port whether its process is running, and `usage` counting
   a pending row once by its id.

5 to 10 are in, the port's leading zero refused among them.

**To write in, a line:**

12. **A dead run's drain file holds every author's rows, and the plan gives it to one. Certain, from the code.** `takePending`
    renames the whole pending file aside, so that file holds every author's rows. "The next drain by the same author takes it
    in" leaves the others' rows there until that author runs again, which is item 94's rider as cl-rv1 found it ("strands
    every author's pending rows … not its own alone"). **Ask:** the next drain by anyone takes a dead run's file in, keeps
    its own rows from it, and puts the rest back in the pending file for their authors. Item 94's test is then each other
    author's row back after one drain.

**Can ride:** a pid is used again by another process in time, so a left file may wait long. That's harmless, since a row
there is only late.

**Verdict:** approved once 12 is written in, with no other look from me. Risk medium, as before. No new fact; the port's new
method, `running(pid)`, needs no git.

**12, checked 2026-12-14 at blob `ba7cf318124e3bb2f2997d16c3e3b6760ac6f15a`** (cl-albo1 msg 309): in as asked, Design 6. The
next drain by anyone takes a dead run's file, keeps its own author's rows, and puts the rest back. Approved, as round 2 said.
