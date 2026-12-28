# The records: checkpoints and archives

How the `records` branch's files are committed, and brought into `main`, by hand until dalbo's json
store writes the records itself (slice-003a) and `dalbo records archive` archives them. Moved here
from `docs/dalbo/system-of-record/merging.md` on 2026-12-12, its steps unchanged, its names made
kinds of work ([processes](README.md)).

## Checkpoints

**Records are committed at checkpoints, not as they're written** (devalbo, 2026-12-11: "i think the
pattern for a while is going to be i do fits of development or pass off jobs to clankers, then get
to a point where i commit things to main... constantly committing to git for record-keeping is not
going to be a thing").

1. **Kept current:** each agent keeps its own files in the records worktree current as things
   happen: its message box, and what else is its own ([P32](../practices.md)). No two writers touch
   one file.
2. **Checkpointed, by name** (cl-ops1 msg 2, 2026-12-12, after two checkpoints that day each took
   the other agent's edits in progress), **by anyone, at any time** (devalbo, 2026-12-12:
   "alternatively, anyone should be able to call for a checkpoint at any time... i think i like that
   take better"): whoever calls it, the scribe or any other agent, gives the maintainer one commit,
   as a marked
   command block ([P31](../practices.md)), that adds only the files it names: `git add -- <paths>`,
   then `git commit -m "<subject>"`, **with no paths** (below, The commit's block). It names its own files, and another agent's only
   when that agent has said they're ready (in a message, or its line on the board); what isn't
   named stays uncommitted for the next. **`by-hand.md` is the exception: every checkpoint takes it
   whole** (devalbo, 2026-12-12, through cl-ops1's msg 21: "Any checkpoint takes it"). It's
   append-only and every agent writes to it, so a line once written is ready by definition, and no
   agent's word is needed. The block is written from `git status --short` read just
   before it's given, and the format check (Archives, step 1) runs over exactly those paths then. When: whenever anyone wants its files on record,
   and always after a big save, a body of work worth keeping (devalbo, 2026-12-12: "ops1 should be bothered if a checkpoint hasn't been done in the past 24 hours, but other than that, yeah, big saves should be checkpointed"); and at least before a
   candidate or an archive, when a clanker has to read something from `records`, and **when none
   has been made in the past 24 hours**, which the scribe sees to. **The daily's backup is its runner's own** (devalbo, 2026-12-24, through cl-ops1/583: "if running backup is part of the dailies, the dailies runner should do the backup"): the store, the messages, the changelog, the day's pages and the runner's own files, committed and pushed as the daily's part 11, its commands shown to devalbo and run on their word. The other writers' documents are a checkpoint of their own, when each says its are ready. Its subject: `records: <one line>`, or `<slice> <kind>: <one line>` for one
   slice's ([P19](../practices.md)). Naming, not holding off: a hold needs a signal from every
   agent mid-edit, a lock that stops every checkpoint when forgotten; naming needs nothing from
   anyone, and fails toward "not yet committed", never "committed half done". It's the step
   `dalbo records checkpoint <paths>` would take.

   **And the check runs at the maintainer's, in a block of its own before the commit's**
   (devalbo, 2026-12-12: "yes, make it part of every commit block"; then, of a block holding a
   paths array and an `&&` chain: "i don't like these "programs in a command" like this... NO! bad
   clanker!"). Two plain blocks, one command a line, no variables, no `&&`: the check, the format
   check over the paths named; then the commit, `git add` naming the same paths and `git commit` naming none,
   and `git log --oneline -1`. The maintainer runs the commit's block only when the check's says
   "All matched files use the correct format"; otherwise it goes back to the writer. So a file
   changed after the blocks were given is caught at the check, not committed out of format. A file
   kept in aligned columns, which the formatter would reflow (an agent's `inbox.md`), is named in
   the commit's block alone.

   ```sh
   cd <records worktree>
   npx --prefix <main checkout> oxfmt --check --config <main checkout>/.oxfmtrc.json --ignore-path docs/dalbo/system-of-record/.oxfmtignore docs
   ```

   **The whole of `docs/`, not a list of paths** (devalbo, 2026-12-14: "can we get all mesasges cleaned up so i can just
   format all records rather than have lots of lines before i can commit a checkpoint?"): what can't be formatted
   without being edited is named in the records' own `.oxfmtignore`, `docs/dalbo/system-of-record/.oxfmtignore`, its paths from that folder, and everything else is checked each time. Not at the root, where `main` has its own: the two met add/add at the archive (cl-ops1 msg 78, 2026-12-14). Today it
   names nine sent messages (a sent message is never edited, and formatting two of them would renumber a list and
   change a quoted line) and every saved session (`sliks/*-session-*/`), kept raw. A file added to it says why, in its comment; a message
   sent from now on is formatted before it's sent, so the list doesn't grow.

   **And the pages found current, in the same block** (slice-012c, part 8; devalbo, 2026-12-16: "i feel like publishing
   to records store is a trigger to make sure everything is rendered"): once `main`'s dalbo has `pages render` (when
   slice-012c lands), the check's block runs `pages render --check` after the format check, from the main checkout, so
   a page missing or stale is named before `records` is committed; exit 1 sends it back, as a format check's issue does,
   and `pages render` writes them again. A page kept by hand is named stale and stays as it is. Until dalbo gives it as
   a step of its own (`records checkpoint`).

   **`records checkpoint` is the commit's block** (slice-033b, on `main` since 2026-12-22):
   it renders what's stale, takes the logs, the pages and `by-hand.md` itself, and each document only when it's named, so
   there's no `git add`, no `pages render --check` and no holding clankers off; other dalbos may write as it runs. The
   format check over `docs/` stays a block of its own before it, and so do the fences and the diff's size (3,
   below), which it doesn't run. Run from the main checkout, each path from the top of the records' repo:

   ```sh
   cd <main checkout>
   pnpm dalbo records checkpoint --subject "records: <one line>" --author <you> --asked-by devalbo --because "devalbo: <their go>" docs/guide/commands.md
   ```

   **Until then, `pages render --check` holds the store's lock for about a minute** (57.4 s, 2026-12-22, and longer as pages are added; backlog item 203), and any other write meanwhile
   is refused `STORE_LOCKED` after ten seconds. So it's run only in a checkpoint's block, once devalbo has said no clanker is writing, and the block
   says so before it.

   ```sh
   cd <main checkout>
   pnpm dalbo pages render --check --author <you>
   ```

   **The JSON store is on `records`** (the shared store's since 2026-12-15, after slice-012a's gate; cl-ops1 msg 143): `store/`
   and the pages (`slices.md`, `slices/*/slice.md`) are committed by name, with no dalbo command running, so no write is
   caught halfway. `store/journal.jsonl` and `store/pages-stale.jsonl` are never committed: they're in
   `docs/dalbo/system-of-record/.gitignore`, beside `store/` (added 2026-12-15, cl-ops1 msg 144, Design 1 of slice-003a3
   having said so and nothing having done it). The block adds by name, never `-A`, and has a line saying no dalbo command
   is running.

   **Whoever writes on `records` formats what they wrote before they say it's ready** (devalbo, 2026-12-14, of a
   clanker's new highlights failing the check: "hopefully ops1 knows to run the formatter after the edits", then
   "yes, add it"): a message, a review, a highlight, a transcript's README, each formatted by its writer, from the
   records worktree, naming only their own files, then checked whole:

   ```sh
   npx --prefix /Users/ajb/Projects/devalbo.com/dalbo-mono-repo oxfmt --config /Users/ajb/Projects/devalbo.com/dalbo-mono-repo/.oxfmtrc.json --ignore-path docs/dalbo/system-of-record/.oxfmtignore <your files>
   npx --prefix /Users/ajb/Projects/devalbo.com/dalbo-mono-repo oxfmt --check --config /Users/ajb/Projects/devalbo.com/dalbo-mono-repo/.oxfmtrc.json --ignore-path docs/dalbo/system-of-record/.oxfmtignore docs
   ```

   and the diff read after (Rules that catch agents out: the formatter "fixes" a broken fence by rewriting what
   follows). The checkpoint's check then confirms; it isn't where a file is first formatted.

   **The commit's block** (changed 2026-12-22, cl-albo1 msg 717, cl-ops1 msg 241). `git commit -- <paths>` reads the files again as it commits, so it
   can take a write made after the `git add`; tried in a scratch repo. With no paths, it commits what was added. So the first line has to print
   nothing: anything it names was staged by somebody else, and the block stops there, before its `git add`.

   ```sh
   cd <records worktree>
   git --no-pager diff --cached --name-only
   ```

   ```sh
   cd <records worktree>
   git add <path> <path>
   git commit -m "<subject>"
   git --no-pager log --oneline -1
   ```

   The writer's own check before the block, reading the formatter's diff (step 3), stays: the
   block's check backs it up, it doesn't replace it.

   **From bfg** (devalbo, 2026-12-12: "leverage what bfg has already done around formatter
   checks"; bfg-mono-repo at `7ce6e0de0`):

   - **Only files that are there are checked** (bfg's `handOffGit.ts`, `formatted`, filters out
     files gone before `oxfmt --check`): a path the block removes goes in its own list,
     `git rm <path>` in the commit's block, never named in the check's, so the check isn't failed
     by a file that's meant to be gone.
   - **A docs-only change is checked by the formatter alone** (bfg's AGENTS: "sender formats, merge
     tool waives docs"): as `records` is here; the block's check is all it needs.
   - **The one handing off formats, before it hands off** (devalbo, 2026-12-12: "i think the one
     doing the handoff runs the formatter before the handoff happens"; bfg's "sender formats", and
     "yes, format at hand-off"): a commit block, a hand-off, a candidate's branch, the sender runs
     the formatter over its files and reads the diff before it gives them; what receives them only
     checks. **Kept different from bfg:** the receiver never formats. bfg's hand-off formats a
     failing docs branch and commits the result; here a failed check goes back to the sender, who
     formats and reads the diff before giving it again: the
     formatter three times changed a list's meaning on 2026-12-12, pulling a paragraph into a list's
     last item ([brittleness smells](../concepts.md#smell-and-its-types)).

3. **Checked before it's given, never fixed and then checked** (devalbo, 2026-12-12: "i guess we
   need to run a checkpoint process to check for broken formatting", after checkpoint-23,
   `0a2b41e`, committed `commands.md` with its code fences broken: an insertion left the command
   tree's fence open, and the formatter, run before the check, rewrote what followed to match, so
   the check passed). Whoever calls the checkpoint, before giving the block, over exactly its
   paths:
   - **The format check, without writing** (Archives, step 1's command, `--check`): a file it
     would change is reformatted by its writer, and the diff read, before it's named. **Read by its
     exit code**, 0 a pass, never by its last line: its summary line reads the same pass or fail,
     and the failure is said a line above it (cl-albo1's `tail -1` let `dd6d3d7` and `715d6fd`
     through with a table out of format, caught by the fresh reader).
   - **The fences:** every code fence paired, none of four or more backticks (a sign the
     formatter has nested what it took for a fence inside another):

     ```sh
     awk 'FNR==1{if(o)print p": fence opened at "a" never closed";o=0;p=FILENAME} /^ *\140\140\140\140/{print FILENAME":"FNR": four or more backticks"} /^ *\140\140\140/{if(!o){o=1;a=FNR}else if($0~/^ *\140+ *$/)o=0} END{if(o)print p": fence opened at "a" never closed"}' <paths>
     ```

     Nothing printed is a pass. (Backticks written `\140`, so the command holds no fence of its own.)

   - **The diff's size:** `git diff --stat -- <paths>`; a file with many more lines removed than
     its writer meant to remove is read whole before it's named.

   A failure stops the checkpoint for that file, not the others; it's named once fixed. A
   [doc smell](../concepts.md#smell-and-its-types) when it's found after a commit. **Designed:**
   `dalbo records checkpoint` runs all three, and the dailies' part 3 runs the fences over every doc. As slice-033b
   builds it, it runs none of them: they stay by hand.

## Archives

**Archiving** brings the `records` branch into `main`: the records are data files recording
history, so it's an archival step, not a candidate (devalbo, 2026-12-10: "i think we need different
terminology from "build a candidate" for a records merge... it's more of an archival step since
we're using data files to record history"; then "use archive"). It happens with each landing, and
whenever the maintainer asks between them ("With each landing, and on demand"). Only documents
change, so it's lighter than a candidate ("Lighter: format check only"): no candidate worktree, no
install, no full check.

**The user guide is folded into `main` regularly, with the records** (devalbo, 2026-12-11: "the
guide should be part of what gets folded into main regularly"): `main`'s copy is the one
`dalbo-init` and `dalbo-work` point at (the package doesn't carry it yet: backlog item 42), so an
archive comes at least with each daily, not only with each landing.

1. **Checked:** the scribe runs the formatter's check over `docs/` with `main`'s formatter config,
   which `records` doesn't have (run from the records worktree, oxfmt finds no config and checks
   against its defaults), and reads the links until the link check exists (slice-003a).
   What's left unformatted is named in the records' own `.oxfmtignore` (Checkpoints, above), so the
   same check as a checkpoint's. From the records worktree:

   ```sh
   npx --prefix /Users/ajb/Projects/devalbo.com/dalbo-mono-repo oxfmt --check --config /Users/ajb/Projects/devalbo.com/dalbo-mono-repo/.oxfmtrc.json --ignore-path docs/dalbo/system-of-record/.oxfmtignore docs
   ```

2. **Merged,** by the maintainer, in the main checkout, with nothing uncommitted there, then
   switched back (devalbo, 2026-12-10: "why can't we just use merge command to pull into main?"):

   ```sh
   git switch main
   git merge --no-ff --allow-unrelated-histories -m "archive the records at <records head, short>" records
   git switch <the branch it was on>
   ```

   `--allow-unrelated-histories` is needed the first time only. A conflict stops the merge;
   `git merge --abort` leaves `main` as it was.

3. **On record:** the scribe adds to the `landing.md` of each slice whose records it carried: the
   records head archived, and `main`'s commit.
