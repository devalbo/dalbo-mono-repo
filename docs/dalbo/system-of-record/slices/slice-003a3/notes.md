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
- **devalbo's top priority, with the message tool** (2026-12-13: "the file based json store and better
  message tool are my top priorities"; "JSON store first"). The message tool, backlog items 25 and 59,
  is built on this store, messages as facts, their files rendered ("As facts, with the JSON store"). So
  this design leaves room for a message fact, and the boxes' layout (`sliks/messages/by-<agent>/`) is
  what a rendering would write.

## devalbo's interview, round 1 (2026-12-13, by cl-albo1)

| Asked                                                 | Answered                                  | Leads to                                                                                                            |
| ----------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| The store a new repo gets, once the JSON store exists | "The JSON store (Recommended)"            | `dalbo init` offers it first; SQLite and Evolu for developing and comparing                                         |
| Where this repo's JSON store lives                    | "In the records worktree (Recommended)"   | `docs/dalbo/system-of-record/store/` in the records worktree, named by the config, a folder outside the store's own |
| Who commits its files                                 | "Your checkpoints, for now (Recommended)" | the records checkpoints; dalbo committing its own writes later, outside the store                                   |
| How much rendering                                    | "Slice pages and the roadmap"             | `slice.md` for each slice and `roadmap.md`, rendered, never edited by hand                                          |

## devalbo's interview, round 2 (2026-12-13, by cl-albo1)

| Asked                                         | Answered                               | Leads to                                                                                                                       |
| --------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Stopped halfway through a command's facts     | "All or nothing"                       | a command's facts written to a side file, moved into the logs only once whole; a stop leaves nothing; `batches: "all-or-none"` |
| This repo's store, once the JSON store exists | "All three in parity (Recommended)"    | SQLite, Evolu and JSON, written together and compared; the JSON files in records are what's kept (formats.md 21)               |
| The facts already in SQLite and Evolu         | "Filled when it's added (Recommended)" | adding the JSON store fills it from the others, each fact with its author, by `facts copy`                                     |
| The four stored starts with a full path       | "Written as they are (Recommended)"    | facts stay exact; `slice start` keeps a path from the repo's root from then on                                                 |

## devalbo's interview, round 3 (2026-12-13, by cl-albo1)

| Asked                           | Answered                             | Leads to                                                                                                                         |
| ------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| When the pages are rendered     | "On every write (Recommended)"       | each write rewrites the pages its facts touch; a test holds each page equal to its facts                                         |
| What the rendered roadmap shows | "What facts know, now (Recommended)" | every slice by parent, its state and owner; order and "needs first" wait for item 36, the hand-kept roadmap beside it until then |
| Split 003a3?                    | "One slice"                          | one plan: the store and its pages                                                                                                |

**Next:** cl-albo1 drafts 003a3's design from these three rounds, formats.md's JSON store and
slice-003a2c's store config, then cl-rp1's review.

## After the land: where this store's ideas go on

- **Checkpoints** (devalbo, 2026-12-15: "i think the spike should also link to slice 3a3", then "and vice versa?"): this
  store's checkpoint would be a git commit of `store/` and its pages, what a records checkpoint is by hand today. What a
  checkpoint is for each store and substore, or that it refuses one, is the substores spike's question, backlog item 95
  (amended 2026-12-15, in `backlog-to-carry.md` until it's on `main`), and the guide's concepts,
  [Checkpoint](../../../../guide/concepts.md#checkpoint), tracks the ripples.
