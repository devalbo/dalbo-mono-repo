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
   then `git commit -m "<subject>" -- <paths>`. It names its own files, and another agent's only
   when that agent has said they're ready (in a message, or its line on the board); what isn't
   named stays uncommitted for the next. The block is written from `git status --short` read just
   before it's given, and the format check (Archives, step 1) runs over exactly those paths then.
   A file that changed after the block was given and before it ran goes in as it is; that's the
   writer's to say, not the caller's to catch. When: whenever anyone wants its files on record,
   and always after a big save, a body of work worth keeping (devalbo, 2026-12-12: "ops1 should be bothered if a checkpoint hasn't been done in the past 24 hours, but other than that, yeah, big saves should be checkpointed"); and at least before a
   candidate or an archive, when a clanker has to read something from `records`, and **when none
   has been made in the past 24 hours**, which the scribe sees to. Its subject: `records: <one line>`, or `<slice> <kind>: <one line>` for one
   slice's ([P19](../practices.md)). Naming, not holding off: a hold needs a signal from every
   agent mid-edit, a lock that stops every checkpoint when forgotten; naming needs nothing from
   anyone, and fails toward "not yet committed", never "committed half done". It's the step
   `dalbo records checkpoint <paths>` would take.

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
   `--ignore-path` doesn't apply `main`'s `.oxfmtignore` to paths in the records worktree, so each
   of its patterns under `docs/` is given as a `!` argument; `sliks/` is the only one now, left as
   written since `9d92e28` (cl-ops1 msg 1, 2026-12-12). From the records worktree:

   ```sh
   npx --prefix /Users/ajb/Projects/devalbo.com/dalbo-mono-repo oxfmt --check --config /Users/ajb/Projects/devalbo.com/dalbo-mono-repo/.oxfmtrc.json docs '!docs/dalbo/system-of-record/sliks/**'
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
