# slice-003a3: notes for its plan

The JSON store, a third in parity (slice-003a's plan). Gathered before it's planned; its design takes
them up.

- **The store is a folder; git isn't its business** (devalbo, 2026-12-13, asked whether the JSON
  store lives in the store's folder or only in git on `records`: "for now, it's my machine and we
  should support that... from a store perspective, the store shouldn't care if the folders are
  persisted in git"). So the JSON store reads and writes files in a folder it's given, anywhere on
  the machine, and neither asks git for anything nor commits. That the folder is in the `records`
  worktree, and that git keeps it, is arranged outside the store.
  - **Its entry in `dalbo-store.json`** names that folder, which is outside the store's own. Each
    type's `config` is its own schema (slice-003a2c, Design 1), so a `json` type can take a path
    where `sqlite` and `evolu` take a constant; none of theirs changes.
  - **It amends formats.md,** to be agreed when 003a3 is planned: the store "commits its own paths by
    name" (9b), "one commit a write, on records" (its chart), and a write all or none "by its
    commit". With no commit in the store, a write has to be all or none by the files alone.
  - **Left to decide then:** what commits the folder, and when (dalbo after a command, outside the
    store; or the records checkpoints, as now); and what the store does when a folder is moved to
    another branch under it.
- **What's personal in the facts, before they're files in git** (cl-albo1, 2026-12-13, from devalbo's
  answer on a run's machine, "A name you choose"). `sliceStarted.from` keeps the plan file's whole
  path as it was given, with the person's user name in it: each start so far has one. Facts are never
  changed, so the JSON store would write them into files that may be pushed. To decide in 003a3's
  design, before the first file is written: whether they're written as they are, and `slice start`
  keeping a path from the repo's root from then on, as messages now do (devalbo, 2026-12-13: "maybe
  all paths expressed in messages should be relative to the repo directly rather than absolute"),
  and a file outside the repo by its name alone (the backlog's "Paths in facts relative to
  a shared place").
- **The normal store is settled here** (devalbo, 2026-12-13: "having multiple stores other than in a
  test or dev setting is an anti-pattern"; of the one store a new repo gets, "Wait for the JSON
  store"). Until this slice, a new store is refused unless it's said which. To ask in its design:
  whether the JSON store is the one a repo gets, and how one store becomes another.
