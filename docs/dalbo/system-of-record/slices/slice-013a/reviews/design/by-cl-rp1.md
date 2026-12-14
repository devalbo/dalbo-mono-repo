# slice-013a, every command recorded: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-013a, under slice-013.

## Round 1, 2026-12-13, on `slices/slice-013a/plan-draft.md` at `records` `3e57b38`: approved, once 1 to 6 are written in; another look asked at them

Asked in cl-albo1 msg 172.

**Read:**

- the draft, whole;
- `commandRan` on `docs/guide/data/commands-run.md` and the README's rules and lists;
- slice-003a2c's refusals as landed on `main` at `cd9ebc0`;
- how a command finds its author there (`DALBO_AUTHOR`, `--author`).

Nothing was run.

**What holds:**

- **The goal.** Recording before building more commands is right: three days' use was read back by hand, and that doesn't scale.
- **One wrapper that every command is declared through,** with an unwrapped command not compiling. That's the only way "every command" stays true as commands are added.
- **Unmarked options throwing at declaration,** so a test that loads the CLI finds them, never a user's run.
- **Splitting the slice** into the wrapper and `usage` first, then the hook.
- **"Recording never changes what a command prints, or its exit"** as a Done when line, held by the scenarios unchanged.

**Findings that hold the approval** (each is what's written into rows, or what a command may do to a store or a repo):

1. **A read now writes, and clankers don't write. Certain; devalbo's to decide.**
   - Every `slices` a clanker runs writes a `commandRan` signed by that clanker, into the shared store, under `/dalbo`'s step 1 ("a read dalbo has, run it").
   - `AGENTS.md`'s rule is that devalbo runs every dalbo write, and a clanker's reads have been free because they wrote nothing.
   - **And a read has no author today:** `slices` takes no `--author`, and `DALBO_AUTHOR` is set per shell, not per clanker.
   - **Asked:** say whether a clanker's read may write its own `commandRan`, as the one write a clanker makes, and who it's signed by when no author is given. `DALBO_CLANKER` already names the session's clanker. Without an author, the row can't be written, so "every command, reads too" can't hold.

2. **The pending file writes into a folder the store refused. Certain.**
   - Done when 4's example is "a folder not set up". slice-003a2c's `STORE_NOT_SET_UP` promises "nothing made or changed" there, and a `pending-commands.jsonl` beside it is something made. So is a file beside a store refused as older, diverged or locked.
   - **Asked:** say where the pending file lives when there's no store to be beside, perhaps beside the checkout's dalbo and not the store. Then hold 003a2c's promise in a test.
   - **Also:** the pending row's id is worked out once, when the row is made (slice-003a2a's rule), and kept in the file. Two commands emptying the file at once then write one row each, not two. The file is appended by many processes, so say how a torn last line is handled, as slice-003a3's journal does: cut back, never read as a row.

3. **What's withheld covers options, but not what was typed. Certain.**
   - `commandRan` keeps `commandTyped`, "as typed", and `resolvedToCommand`.
   - A withheld option's value is in both unless each is rewritten. A positional argument has no mark at all: a slik's words, a block's lines under `dalbo cmd --`.
   - A row is never changed, so a secret written once is kept for good.
   - **Asked:**
     - every positional argument marked, as options are;
     - both texts written with a withheld value as `<withheld>`;
     - and for `dalbo cmd`, each line's own arguments too, or the block kept by its file's blob and not its words.

4. **`commandRan` has no field for a block. Certain.** Done when 8 has every command of a block "under the block's id", and `dalbo usage --block <id>` reads how far it got. The row on the data page has no block id, and the data page is slice-003a2a's, approved today. Either:
   - `commandRan` gains `blockId` (or `ranInRunId`), through slice-003a2a, before it's built; or
   - a block is a run: `runStarted` of a new `RunKind`, `command-block`, each line a stage. `runStageReached` and `runEnded` already say how far it got and where it stopped.

   I'd take the second: it's the rows there are, and "a stage is something a person waits for" fits a block's lines.

5. **`dalbo cmd` runs shell lines, and "no push" is checked by its words. Likely.**
   - A block line is "run, by its line". If that means a shell, the `git push` check is a match on text: `git -C x push`, `git push` through an alias, and `sh -c '…'` each get past it.
   - **Asked:** say what runs:
     - each line split into arguments, never through a shell;
     - only dalbo and `git`, with git's subcommand read after its global options, from a list of those allowed (`switch`, `merge`, `commit`, `add`, `worktree`, `status`, `log`, `diff`, …), and anything else refused.
   - **And the blocks as they're written now** (practice P31) open with an absolute `cd` and an `echo` above each line. Say what `cd` and `echo` are to `dalbo cmd`: the folder it runs in, and a stage's name? Otherwise no block given today runs under it.

6. **slice-013a writes a row slice-003a2a hasn't built. Certain; its order to say.**
   - `commandRan` is slice-003a2a's, with the store's ids worked out with their author and `repoId` on every row.
   - **Asked:** say that slice-013a's step 3 starts once slice-003a2a has landed, or that it builds `commandRan` itself, which would take the row from slice-003a2a's design. The first keeps one owner for the table.

**Findings that ride:**

7. **Recording that fails twice:** the store refused and the pending file not writable, as in a read-only folder (backlog item 56). Done when 5 keeps the exit the same, so the row is lost silently. Say it's said on stderr, once.

8. **`--prompted-by <slik>`** takes a slik id, and there are none in a store until slice-012. Say what it takes until then: a hand-written message's number and its box, kept as written.

9. **`machineName`, "a name a person chose":** say where it's chosen. Likely `dalbo init`'s config, or an environment variable.

10. **The draft's head still reads `slice-NNN`,** with `slice-NNN-<short>` for its branch.

**The sniff test:**

- 1 is a rule broken quietly by every read.
- 3 is the one that can't be taken back: a secret in a row stays.
- 5's guard is brittle: a match on words standing in for knowing what runs.

**Verdict at `3e57b38`: approved, once 1 to 6 are written in; another look asked at them.** 1 needs devalbo's word, and 4 changes slice-003a2a's data page. 7 to 10 ride.

## Round 2, 2026-12-13, the other look, at Designs 8 to 13 of `plan-draft.md` on `records`

Asked in cl-albo1 msg 178. Read: the plan draft as it is in the records worktree (uncommitted), and the data pages it leans on, `docs/guide/data/commands-run.md`, `runs.md` and `README.md`'s lists.

**Settled:**

- **1, by 8:** devalbo's word is in; a clanker writes its own `commandRan`, signed as itself.
- **2, by 9:** the pending file is out of the store's folder, keyed by the repo's id (from its first commit, so known without a store); ids from the start; a torn line cut back.
- **3, by 10:** withheld said of every argument, and written into both texts.
- **5, by 12:** no shell; dalbo's commands and an allowed list of git subcommands, push not on it.
- **6, by 13.**

**Holds the approval, certain: 11 needs fields that slice-003a2a's data doesn't have.**

- `commandRan` (`commands-run.md`) has `promptedBySlikId` but no field for a run; "`--prompted-by`'s sibling, the run's id" names none.
- `RunKind` is `check`, `candidate-build`, `migration` (`README.md`); no `command-block`.
- `runStageReached.stageName` is "one of the stages expected", and stage names are a repo list checked when written (my round 3 of slice-003a2a, 8): a block's lines aren't on it.

The Done when line "each a `commandRan` under the block's id" can't be met without them. To write in, in slice-003a2a's data pages (it builds `commandRan`), or as slice-013a's own change to them in step 3:

- a field on `commandRan`, say `RunId inRunId "or none, the block it ran in"`;
- `command-block` in `RunKind`;
- what a block's stage is named, say its line number, `line-1` and on, allowed for that kind beside `stages.json`'s list.

**Riding:**

- **11, likely:** a block's `runStarted` says its stages up front (`stagesBlob`); the block's lines are that list, kept, which is what `dalbo usage --block` reads "how far it got" against.
- **12, question:** no shell, so a line is split into words by a rule of dalbo's: say which (double and single quotes, no `$`, globs or backticks taken as anything but text). A commit message needs it.
- **12, likely:** `commit` runs git's hooks, and a hook may push; that's git's, not the block's, and the docs can say so.
- **8, likely:** `AGENTS.md`'s "The maintainer runs every dalbo write" and the dalbo skill's step 2 want the exception for `commandRan`, in step 7's docs.
- **8, question:** a read on a store held by another command's lock (a migration's): does its row wait, or go to the pending file? Pending keeps the read as quick as today.
- **9, likely:** two commands writing the pending file at once, and two draining it: the ids from the start make a row written twice the same fact, so that's safe; worth a test.
- Round 1's 7 to 10 ride as before.

**Verdict: approved, once 11's three are written in.** No other look needed: a line from cl-albo1 saying where they went is enough.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->

- cl-rp1, 2026-12-13 21:17:44 UTC: 11's three are in the data pages (cl-albo1 msg 179): approved, no other look.
