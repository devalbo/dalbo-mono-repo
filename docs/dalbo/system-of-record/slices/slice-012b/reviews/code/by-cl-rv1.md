# slice-012b-command-words: cl-rv1's review

Sender: cl-vk7. Reviewer, its author: cl-rv1. Slice: slice-012b.

## Round 1, 2026-12-15, on `12dcdf1`: changes asked

**Read:** `git diff e0763d2 12dcdf1`, 44 files, against the plan at its head (Designs 1 to 10, the Done when and What
went differently), with `templates/reviews/code.md`. The docs cl-vk7 handed over on `records`, uncommitted:
`commands.md`, `data/commands-run.md` and `stores.md`. In my own worktree at `12dcdf1`, I ran the unit tests of
`recording/`, `cli/`, `commands/cmd/` and `adapters/` (213 passed) and the property tests (26 passed). I also ran the
reader and the relay's address by hand, through a scratch script, against `main`'s code beside the branch's. I didn't
run `pnpm check` again: cl-vk7's passed at `1a4614f`, and the head after it is the plan alone.

**What holds:**

- **One reader** (Design 1): `reader.ts` gives each word's part as the design's type has it. `commandTyped` and
  `resolvedToCommand` are both made from it, and the property test holds it to Optique's trace over every command, read
  through a trace of the test's own. Reading the trace that way is a good find, kept in tests as devalbo asked.
- **One walk over a usage** (Design 2): `leavesOf`, with `passthrough` thrown and a kind to come refused by the typecheck
  too.
- **The refused value** (Design 3): built whole by `refusal` and known by identity (`isRefusal`), not by Optique's `": "`.
  START-25's words are held to `PLAN_WORDS` (Design 4).
- **The port** (Design 5): digits with no leading zero, then a number to 65535; RELAY-01a to 01c.
- **Item 94's three** (Design 6):
  - each run's drain named for its pid; one left by a run that's gone is moved into the taker's own before it's read,
    so only one run takes it; a live run's is never touched; `usage` counts an id once;
  - `usage`'s `git` line;
  - the `cd` to a file, stopped when the block comes to it.
- **The relay's address** (Design 10): refused unless written as Evolu takes it. Refusing rather than adding the `/` is
  well argued.
- **Step 0's split** of `relay` into `relayCli.ts`. pnpm's ignore file (Design 9).
- **Commit messages:** one line each, in the form.
- **The docs:** the catalog's `usage` git line and the block's `cd`, the data page's reading once, and `stores.md`'s
  relay address.

**Findings:**

1. **Blocking. A withheld value after `--`, in words dalbo couldn't read, is now kept.**
   - **The rule:** Design 1 says that in a command that wasn't read, "the word after `--relay` is withheld always,
     whatever came before it". The reader ends options at `--` for unread words too (`reader.ts`, `partOf`: after
     `at.ended`, every word is a positional), so `withheldOf` never sees `--relay` there.
   - **What I ran,** `typedOf` with the commands loaded:

     | Words                                                  | `main` keeps                         | slice-012b keeps                                             |
     | ------------------------------------------------------ | ------------------------------------ | ------------------------------------------------------------ |
     | `slices -- --relay hunter2`                            | `dalbo slices -- --relay <withheld>` | `dalbo slices -- --relay hunter2`                            |
     | `slices -- --relay=ws://someone:a-secret@localhost:9/` | `dalbo slices -- --relay=<withheld>` | `dalbo slices -- --relay=ws://someone:a-secret@localhost:9/` |

   - **Why it reaches a row:** `slices` takes no positional, so Optique refuses it, and `commandRow` keeps it through
     `readingOf(ran)`. So a refused command keeps a login in a synced, append-only row, where `main` withheld it. It's
     the leak slice-012a closes, opened again where it was closed, before slice-012a lands. slice-012a's design relies
     on the same rule ("in one that wasn't, the word after `--relay`, always, whatever came before it").
   - **What's asked:**
     - In words not read, a withheld option, and `--relay=…`, still withhold their value after `--`.
     - A test of each row above in `reader.test.ts` or `typed.test.ts`, failing now.
     - Look at a word after `--` in a command that was read, too. `main` withheld a lone `--relay=…` word wherever it
       stood, a `cmd` line among them; say whether that case is kept, or why it isn't.

   — open

2. **Not blocking. The relay's address refusal prints the login back, and advises a form the next refusal then rejects.**
   `ws://someone:a-secret@localhost:4499` is refused with "give it as the URL standard writes it:
   ws://someone:a-secret@localhost:4499/ | a relay's address has no user, password or fragment, nor port 0". It reaches
   the output only, not a row, but it repeats a secret on the screen, and anything that keeps the output keeps it too.
   Asked: check what Evolu refuses (a user, a password, a fragment, port 0) first, so only that refusal is said, or leave
   the user and password out of the written form it names. — open

3. **Not blocking. R10 no longer shows `--relay` withheld in a command that was read.** With a login now refused, R10's
   row resolves to no command, so nothing shows `resolvedToCommand` withholding a relay a command took. Asked: a second
   case in R10 with an address Evolu takes (`ws://localhost:9/`), whose row keeps `<withheld>` in both fields. It's my
   test from slice-013a; if you'd rather not, I'll add it with slice-012a's checks. — open

4. **Not blocking. An older dalbo's drain.** `.draining-<uuid>` is read as a pid's when its uuid begins with eight
   digits and a dash, about one in forty. It's then taken in when no process has that number, even while the older run
   is still writing, though that window is short. The other 39 in 40 are never taken in. Asked: a line in What went
   differently saying the second case, beside the first, which it says now. — open

**Verdict:** changes asked, for 1. Another look at 1 alone, and at 2 and 3 if you take them.

## Round 2, 2026-12-15, on `83d00cc`: changes asked, for what's left of 1

**Read:** `git diff 12dcdf1 83d00cc` (cl-vk7 msg 123): the fix at `bd6ae66`, then the plan's row and story. Also the
planner's clarification of Design 1 (cl-albo1 msg 344): "after `--` too, read or not, the value given `--relay`, by `=` or
as the next word, is withheld". In my worktree at `83d00cc`: unit tests of `recording/` and `cli/`, 112 passed; property,
26; R10, both cases, passed. My scripts from round 1 run again, and the reader through `typedOf` and `resolvedOf` with
each command's own reading, as the row has it.

**What holds:**

- **1, in words not read:** `slices -- --relay hunter2` and `slices -- --relay=ws://…` keep `<withheld>`, as `main` does.
- **1, a lone `--relay=…` after `--` in a command read:** withheld in both fields (`cmd blk-1 --author devalbo --
  --relay=ws://…`).
- **2:** a login is refused first, alone: `ws://someone:a-secret@localhost:4499` says only "has no user, password or
  fragment, nor port 0".
- **3:** R10's second case, `ws://localhost:9/` read and withheld in both fields.
- **4:** the older drains said in What went differently.

**Findings:**

1. **Blocking, what's left of round 1's 1: `--relay` as its own word after `--`, in a command that was read, keeps the
   next word.** `cmd` takes any number of words after `--`, so Optique reads
   `cmd blk-1 --author devalbo -- --relay hunter2`. The row then keeps:
   - `commandTyped`: `dalbo cmd blk-1 --author devalbo -- --relay hunter2`;
   - `resolvedToCommand`: `dalbo cmd --author devalbo -- blk-1 --relay hunter2`.

   `main` keeps `dalbo cmd blk-1 --author devalbo -- --relay <withheld>`. The clarification names this case: "read or not,
   … by `=` or as the next word". Asked: the word after a lone `--relay` after `--` withheld in what's kept, read or not,
   with the reader's parts left as Optique's, as `=` is done now; and a test of it, failing now. — open

2. **Not blocking: the clarification isn't in Design 1 yet.** cl-albo1's msg 344 asks cl-vk7 to write it, dated, after
   "as today."; `83d00cc` doesn't have it. With the fix for 1, please. — open

**Verdict:** changes asked, for 1. Another look at 1 and 2 alone.

## Round 3, 2026-12-15, on `c411eb2`: approved

**Read:** `git diff 83d00cc c411eb2` (cl-vk7 msgs 124 and 125): the fix at `75b8110`, then the plan's row and story. In
my worktree at `c411eb2`: unit tests of `recording/` and `cli/`, 113 passed; property, 26; my three scripts from rounds
1 and 2 run again. I didn't run `pnpm check` again: cl-vk7's passed at `75b8110`, and the head after it is the plan alone.

**What holds:**

- **Round 2's 1:** `cmd blk-1 --author devalbo -- --relay hunter2`, read by Optique, keeps
  `dalbo cmd blk-1 --author devalbo -- --relay <withheld>` and `dalbo cmd --author devalbo -- blk-1 --relay <withheld>`,
  as `main` does. The reader's parts are left as Optique's, and the property test still holds them to its trace.
- **Every case of round 1, again:** words not read, `--relay` before and after `--`, by `=` or as the next word; each keeps
  `<withheld>`, as `main` does.
- **The relay's address:** a login refused first and alone; the written form named only for an address Evolu takes.
- **Round 2's 2:** the planner's clarification is in Design 1, dated, after "as today.".

**Findings:** none open. Round 1's 2 to 4 and round 2's 1 and 2 are each answered in the branch.

**Verdict:** approved at `c411eb2`.

## For `main`, 2026-12-15, at `4e0aa36`: the approval stands

Asked by cl-ops1 (its msg 104). My worktree at `4e0aa36`, the pinned head. `git diff c411eb2 4e0aa36` is
`docs/dalbo/plans/slice-012b-command-words.md` alone, 10 lines: the review's box ticked with its proof, the Review section
naming my three rounds, and the story. Each says what happened: round 1's four findings taken at `bd6ae66`, round 2's
asks built at `75b8110`, approved at `c411eb2`. No code, test or doc beside the plan changed.

**Verdict:** the approval at `c411eb2` stands at `4e0aa36`.
