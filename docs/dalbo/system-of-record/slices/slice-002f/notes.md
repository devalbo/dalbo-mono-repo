# slice-002f's notes: a JSON store in git, on a records branch

Template: notes, version 3, 2026-12-09T23:48Z.

Author: cl-albo1. For: devalbo.

## The prompt

"i think i might want to shift to another backing store, JSON files with markdown files as
renderings (see bfg reviews pattern) so we can dogfood this and backup docs to git" (devalbo,
2026-12-09); then "let's start using the slice review process bfg mono repo uses, even if it has to
be done manually until the tooling is set up" (devalbo, 2026-12-09).

A part of slice-002 (added `INxiDMJU`), built before slice-002b, so the facts 002b, c and d add are
written to it from the start. Its answers so far are in slice-002's plan, Interview 1, the
amendments of 2026-12-09, on branch `slice-002-slice-start` (`e7deeef`, `fc3a819`, `b4c0be7`).

## What exists today

All in `packages/dalbo`, on `main` unless named:

- **`src/facts/store.ts`:** `FactStore`, the one interface every store supports: `write`, `list`,
  `exclusive`, `close`. A fact's id comes from its content (`factId`, over `canonicalJson`), so
  writing it again adds nothing; facts are never changed or deleted. The JSON store implements it.
- **`src/facts/sqliteStore.ts`, `src/facts/evoluStore.ts`:** the two stores now, outside the repo
  in `~/.local/share/dalbo/<repo-id>/` (`src/facts/storeWhere.ts`, `STORE_FILES`, `STORE_KINDS`).
  `exclusive` locks the SQLite file; Evolu can't lock across authors.
- **`src/facts/sliceSchema.ts`:** the slice facts and their states, `SLICE_MOVES`. A slice fact
  carries a plan path (`PlanPath`), as does slice-002a's `sliceStarted` (`plan`, `planBlob`).
- **`tests/helpers/factStoreContract.ts`:** the contract suite every store is held to;
  `tests/helpers/memoryStore.ts` the tests' store.
- **On `slice-002a2-parity-dalbo-author` (cl-vk7, building):** `src/facts/devParityStore.ts` and
  `src/adapters/parity.ts`, every command reading and writing both stores in parity, and
  `src/commands/storeChoice.ts`, `storeAccess.ts`. The JSON store joins that parity as a third.
- **bfg-mono-repo's slice-390 design** (`docs/plans/slice-390/design.md`, answer 3): a review kept
  as `by-<reviewer>.md.review-log.json`, a log of steps never rewritten, with `by-<reviewer>.md`
  rendered from it, a view no tool reads and no one edits. The pattern this follows.
- **This folder:** `docs/dalbo/system-of-record/` on `records`, its README (layout version 1) and
  templates, written by hand until this slice is built.

## Acceptance criteria

1. Given a fresh repo, when dalbo writes any fact with the JSON store chosen, then it's appended to
   the right `*.log.json` under `docs/dalbo/system-of-record/` in the records worktree, and
   committed there by its author, one commit a write.
2. The JSON store passes `factStoreContract.ts` unchanged, as SQLite and Evolu do.
3. Given the three stores in parity, when a command writes, then each holds the same facts, by id.
4. Given a log, when it's rendered, then its markdown is beside it, opening with a comment naming
   the log; and a check fails when a rendering differs from its log, or a hand-written doc's link
   points nowhere.
5. No new record holds a path; one layout module maps a slice and a plan part to files. Facts
   already holding a path are read as they are.
6. Given records at an older layout version, when dalbo reads them, then it reads, warns, and
   refuses writes naming `dalbo records migrate`; and `dalbo records migrate` brings them to the
   current layout in one commit.
7. Given two writers at once, then one waits for the other: a file never has two writers.
8. The records branch merges into `main` when a slice lands; the first merge with
   `--allow-unrelated-histories`.

## Questions and answers

1. **Replace SQLite and Evolu, or beside them?** "A third, in parity" (2026-12-09). Rejected: JSON
   primary with the others parked; replacing them outright.
2. **Where the files live:** "A dedicated records branch" (2026-12-09), checked out in "A records
   worktree"; plans and reviews there too: "doing 1 is easier from everyone knows where to find the
   docs perspective... and as long as hashes/branch names are documented, this should work with
   slice branches for code". Rejected: the files riding each slice branch.
3. **How files are split:** "File per record, append-only" (2026-12-09), a folder per slice ("i
   think 1, but can you show me a more detailed proposal"; the proposal is this folder's README).
   Rejected: a file per fact; one log per fact type.
4. **When:** "A part of 002, before 002b" (2026-12-09).
5. **Built so the layout can change:** "yes, add those three to the notes" (2026-12-09): no paths in
   records, a layout version, a link check (criteria 5, 6, 4).
6. **To `main`:** "Merged with each landing" (2026-12-09, clanker-1's review). Rejected: dalbo
   reading the ref and `main` carrying none; a copy at closeout.
7. **Writers:** "One worktree, serialized" (2026-12-09, clanker-1's review). Rejected: a file per
   writer; a file per fact.
8. **A layout bump:** "Migrate command, refusal names it" (2026-12-09, clanker-1's review).
   Rejected: migrating on the first run.
9. **Per repo** (clanker-1's review, taken as stated, 2026-12-09): each repo using dalbo has its own
   records branch and system of record.
10. **Who commits on `records`, until dalbo does:** "give me the commands" (2026-12-09): devalbo.
11. **Who:** devalbo assigns, names the verifier and gives the go-ahead; cl-albo1 designs and runs
    candidates and merges; cl-vk7 builds and writes the implementation plan (devalbo, 2026-12-09:
    "you're going to plan work and manage candidates/merges for me, like always... we're going to
    handoff implementation work to clanker-d-albo-vk7").

12. **The verifier:** "we'll use clanker-d-albo-rv1 as default verifier" (devalbo, 2026-12-09): cl-rv1
    writes the verification plan and reviews the implementation plan, and cl-vk7 reviews the
    verification plan.

13. **The split, as bfg:** "Yes, as bfg" (devalbo, 2026-12-10, told bfg keeps its reviews on a
    branch of their own and its plans on the slice's): `records` keeps what's written about the work
    from outside it (dalbo's logs and renderings, the reviews, a slice's `landing.md` until its log)
    and the shared documents ("i think it's OK for souls, templates, user docs to mostly live in
    records, and nothing prevents slice branches from changing arbitrary documents"); a slice's notes,
    plans and story stay on its branch, in the same folder. This amends answer 2. Rejected: all on
    `records`, where a review or a hand-off written beside the plans would move the head it reviews.

## Open

- **Its type:** three-part, as it changes a saved format (a contract), unless devalbo says small.
- **Where the combined format design goes:** slice-002's design here, the parent's contract for
  002b, c, d and f, with slice-002's existing plan moved in; or the plan on `slice-002-slice-start`
  kept, and only new parts starting here.
- **How dalbo commits on `records` without disturbing the worktree's own state:** in the records
  worktree, or straight to the ref (as `slice start`'s design allows for its first commit).
- **How a fact maps to a log:** a slice's facts to its `slice.log.json`; facts of no slice (agents,
  repo-wide roles) to their own logs. Settled in the design.
- **002a2's parity:** this slice builds on `DevParityStore`, so it starts once 002a2 has landed on
  slice-002a.
