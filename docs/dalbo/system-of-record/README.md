# dalbo-mono-repo's system of record

Layout: version 1, 2026-12-09.

Where this repo's slices are recorded: their records, plans, decisions and reviews. It lives on the
`records` branch, checked out in the `dalbo-mono-repo-records` worktree, and is merged into `main`
when a slice lands. Code stays on each slice's branch; what's here names those branches and commits
by name and hash. Decided in slice-002's plan (Interview 1, the amendments of 2026-12-09).

## What's here

```
README.md                  this file, by hand: the layout and its version
roadmap.md                 rendered: every slice, its state, type, who's who, its branch and head
templates/                 the plans' templates, each versioned (from bfg-mono-repo's)
  notes.md  design.md  implementation.md  verification.md  plan.md  decisions.md
  reviews/                 the review form (review.md) and each kind's guide
agents/                    agents.log.json, agents.md: each agent, a person or a clanker
roles/                     roles.log.json, roles.md: roles granted to the whole repo, and revoked
souls/SOUL-<NAME>.md       by hand: each clanker's name, role and what it carries; a session's start
slices/<slice-NNN>/        a folder per slice, flat; a part's parent is read from its id
  slice.log.json  slice.md the slice's record, and its rendering
  notes.md                 the prompt, the answers, what exists, the acceptance criteria
  design.md  implementation.md  verification.md   a three-part slice's plans
  plan.md                  a small slice's one plan
  story.md                 dated entries; resume from the last
  decisions.log.json  decisions.md   decisions after the go-ahead
  reviews/<part>/by-<reviewer>.md    design, implementation, verification, plan, code, sign-off
```

Until slice-002f builds the JSON store, nothing here is rendered: the logs and their renderings
don't exist yet, and plans, stories and reviews are written by hand, from the templates.

## Rules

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
neither its author nor its requester. Here devalbo assigns, names each slice's verifier and gives
the go-ahead; clanker-d-albo1 (`cl-albo1`) designs and runs candidates and merges;
clanker-d-albo-vk7 (`cl-vk7`) builds; clanker-d-albo-rv1 (`cl-rv1`) verifies, by default (devalbo,
2026-12-09: "we'll use clanker-d-albo-rv1 as default verifier").

The templates still name bfg-mono-repo's docs where dalbo-mono-repo has none of its own
(STARTING_A_SLICE.md, work-items.md, TEST_PLAN.md, code-style rules).
