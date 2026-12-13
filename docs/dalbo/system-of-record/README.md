# dalbo-mono-repo's system of record

Layout: version 1, 2026-12-10.

Where this repo's slices are recorded. `docs/dalbo/system-of-record/` is one folder in two kinds of
branch, meeting in `main`, as bfg-mono-repo keeps its recorded reviews apart from its plans (devalbo,
2026-12-10, asked to split as bfg does: "Yes, as bfg"; and "i think it's OK for souls, templates,
user docs to mostly live in records, and nothing prevents slice branches from changing arbitrary
documents"):

- **On `records`,** checked out in the `dalbo-mono-repo-records` worktree: what's written about the
  work from outside it, so writing it never moves a head under review: dalbo's logs and their
  renderings, the reviews; and the shared documents: this README, `merging.md`, the templates, the
  souls. Archived into `main` when a slice lands, or when devalbo asks (`merging.md`, "Archiving
  the records").
- **On each slice's branch:** the work's own documents, in its folder `slices/<slice>/`: notes,
  design, implementation, verification or plan, story. They're reviewed at a pinned head
  there and land with the work. A part's plans start on its parent's branch until its own exists.

Code stays on the slice's branch; the records name branches and commits by name and hash.

## What's here

dalbo's user guide isn't here: it's [`docs/guide/`](../../guide/README.md), written on `records`
and folded into `main` with each archive, where people look for it (devalbo, 2026-12-11: "yes,
move it to docs/guide before the archive").

```
README.md                  this file, by hand: the layout and its version
merging.md                 moved, 2026-12-12: the guide's processes (docs/guide/processes/)
templates/                 the plans' templates, each versioned (from bfg-mono-repo's)
  notes.md  design.md  implementation.md  verification.md  plan.md  decisions.md
  reviews/                 the review form (review.md) and each kind's guide
roadmap.md                 by hand: the slices in the order they're meant to land, until rendered (below)
by-hand.md                 by hand: commands asked through /dalbo that dalbo doesn't have yet
concept-store.md           by hand: ideas parked before they are work: names in waiting, concepts, loose ideas
backlogs/                  by hand: each agent's asks, a folder per agent, a file per asker; devalbo's the user backlog
sliks/                     by hand: sliks and skeins kept raw, a folder per skein, until `dalbo slik`
code-regions.md            by hand: the repo's code regions, each with its principal clanker
souls/SOUL-<NAME>.md       by hand: each clanker's name, role and what it carries; a session's start
store/                     the JSON store's root: its logs, and nothing else
  slices/<slice>/slice.log.json      the slice's facts, its reviews' too
  slices/<slice>/decisions.log.json  its decisions after it's picked up
  runs/<yyyy-mm-dd>.log.json         the check runs of a day (slice-003a)
  candidates/<yyyy-mm-dd>.log.json   the candidates and their landings of a day (slice-003c)
  agents/agents.log.json             each agent, a person or a clanker
roadmap.md  agents.md      rendered from the store: every slice, in order; the agents
slices/<slice-NNN>/        a folder per slice, flat; a part's parent is read from its id
  slice.md  decisions.md   rendered from its logs in store/
  reviews/<part>/by-<reviewer>.md   records: design, implementation, verification, plan, code, sign-off
  landing.md               records, by hand until its slice.log.json: handoffs, candidates, landing
  notes.md  story.md       the slice's branch: the prompt and answers; dated entries
  design.md  implementation.md  verification.md   the slice's branch: a three-part slice's plans
  plan.md                  the slice's branch: a small slice's one plan
```

Until slice-003a builds the JSON store, nothing here is rendered: the logs and their renderings
don't exist yet, and plans, stories and reviews are written by hand, from the templates.

## Rules

- **The store has one root,** `store/`, holding its logs and nothing else (devalbo, 2026-12-10:
  "for the JSON store, let's require it to be rooted in a single directory in the repo"); its
  renderings are written outside it, beside the documents they go with.
- **Rendered files are never edited.** Each begins with a comment naming the log it's rendered
  from; a check renders again and compares.
- **Logs are appended to, never rewritten.** A wrong record is answered by a later one, or the
  store is restarted (docs/AGENT_CONDUCT.md on `main`).
- **One writer:** every write is made in the records worktree, one at a time, under dalbo's lock.
  Until dalbo writes here, files are written by hand and the maintainer commits them.
- **No paths in records:** a record names a slice, a plan part and a blob hash; dalbo's layout
  module maps them to files, so the layout can change.
- **The layout's version** is the line at the top of this file. A change bumps it, and
  `dalbo records migrate` brings a repo's records to it.

## The process, by hand for now

**ALL COMMUNICATION GOES THROUGH devalbo, WHO SENDS EVERY MESSAGE FROM CLANKER TO CLANKER** (devalbo,
2026-12-09: "ALL COMMUNICATION GOES THROUGH ME!!! I SEND ALL MESSAGES FROM CLANKER TO CLANKER!!!").
A review, a plan or a reply for another clanker is committed here by devalbo, then passed on by
devalbo as a message naming the file and the commit.

bfg-mono-repo's `docs/principles/practices/STARTING_A_SLICE.md`: notes, then a design reviewed by
the assigner, then implementation and verification plans by different hands, each reviewing the
other's, then the go-ahead, then decisions; or, for a small slice, one plan and one reviewer who is
neither its author nor its requester. Here, since slice-002's reviews, there are no roles: peers,
each plan approved by someone who didn't write it, then a queue any peer picks up from
(formats.md 13, 14). devalbo names each slice's verifier and runs every dalbo write for now; clanker-d-albo1 (`cl-albo1`) plans and designs, and keeps the docs;
clanker-d-albo-ops1 (`cl-ops1`) carries the building, the reviews and the merges, coding only to
unblock (devalbo, 2026-12-12); clanker-d-albo-vk7 (`cl-vk7`) builds; clanker-d-albo-rv1 (`cl-rv1`) verifies, by default (devalbo,
2026-12-09: "we'll use clanker-d-albo-rv1 as default verifier").

The templates still name bfg-mono-repo's docs where dalbo-mono-repo has none of its own
(STARTING_A_SLICE.md, work-items.md, TEST_PLAN.md, code-style rules).
