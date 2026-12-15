# slice-NNN: one home for each document, reached from anywhere by reference

Branch `slice-NNN-<short>`. Designed by cl-albo1; built by <devalbo's choice>. Decided by devalbo.

Affects: where documents live across `main` and `records`; how one links to another; the carry page; plan drafts after
`slice start`; the archive; a link check over both branches. Little code: a check, and `slice start`'s handling of a draft.

**State: designed and approved by cl-rp1 (its round 2, 2026-12-15), devalbo interviewed; waiting on its builder, named by
devalbo, and on slice-012b and slice-017 landing before its moves (Design 8).**

## Why this slice

devalbo, 2026-12-15, asked whether the trouble is that `records` and `main` "need to be synced somehow", then: "yeah, we
need a slice for that... want to take a stab at creating it and coming up with a first version plan?".

What's there now, read from git on 2026-12-15:

- **`records` holds only `docs/`.** Archiving merges it into `main` at the same paths ([records](../../../../guide/processes/records.md),
  Archives), one way. So on `main` every relative link resolves, often to a copy that lags; on `records`, everything that
  lives only on `main` is missing: AGENTS.md, `docs/requirements.md` (the backlog), `docs/dalbo/plans/` (started plans),
  `docs/dalbo/features/`, `review-briefs.md`, `slice-lifecycle.md`. At the merge base `8c22b46`, `main` was 921 commits
  ahead of `records` and `records` 4 ahead of `main`.
- **Where it bit, in one day:**
  - links from `records` to plans, and 26 plan drafts' template links, broken there (the daily's part 3);
  - the carry page (`backlog-to-carry.md`), a sync by hand: backlog items and AGENTS.md's words drafted on `records`, copied to
    `main` by whichever slice commits docs next, and item 95 amended after it was carried;
  - a plan draft left on `records` after `slice start` copies it to `main`, so two plans, the draft drifting (slice-012a's
    clarifications are in the started plan only);
  - stale words beside their source: the catalog saying slice-003a3 "not landed" a day after it landed.

devalbo's principle, "A rendering isn't kept beside its source", says what to do instead of syncing: **one home for each
document, and every other place reaches it by reference, never by copy.** What stays a copy on purpose, the archive, is said
to be one.

## Interview

| When       | Asked                                                                                         | Answered, in their words                                                                                                                                                                                         | Where it's written |
| ---------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-15 | Q2: the backlog, on `main` or `records`?                                                      | "Move to records (Recommended)"                                                                                                                                                                                  | Design 1           |
| 2026-12-15 | Q4: a plan draft after `slice start`?                                                         | "Replaced by a pointer (Recommended)"                                                                                                                                                                            | Design 6           |
| 2026-12-15 | Q5: how a document reaches one on the other branch?                                           | "<branch>:<path>#anchor (Recommended)"                                                                                                                                                                           | Design 3           |
| 2026-12-15 | Q6: the archive, one way?                                                                     | "One way, a snapshot (Recommended)"                                                                                                                                                                              | Design 2           |
| 2026-12-15 | Q3: AGENTS.md's changes, how they reach `main`?                                               | "can we have agents live on records, or will that fuck shit up from a findable perspective?"; then, asked of a thin bootstrap on `main` and its body on `records`: "Thin on main, body on records (Recommended)" | Design 4           |
| 2026-12-15 | Q1: the homes, and the review briefs and lifecycle?                                           | "if these are slice specific, they should probably live where other slice docs live... is it weird to fann stuff from main back to records?"; then "Yes, take the table (Recommended)"                           | Designs 1, 5       |
| 2026-12-15 | cl-rp1's 3: the import, the records worktree's or `main`'s archived copy (`@docs/AGENTS.md`)? | "i'm not sure what @docs means"; then, explained: "let's do 2 for now, but that's going to imply some setup on a fresh checkout to a new machine"                                                                | Design 4           |
| 2026-12-15 | cl-rp1's 5: `AGENT_CONDUCT.md` to `records`?                                                  | "follow the body to records, but a lot of rules about "how to do things" should really be in a linked process document anyway"                                                                                   | Designs 1, 4       |

## Goal

Every document has one home, written once; every other place reaches it by a reference that resolves on either branch, and a
check says when one doesn't.

## Done when

- [ ] `docs/guide/homes.md` on `records`: every kind of document, its one home, why, and how it's reached from the other
      branch; the archive named as a copy. _Why:_ a writer knows where a thing lives before writing it twice.
- [ ] Each kind moved to its home, as the interview settles, with nothing left behind but a reference. _Why:_ no second copy
      to drift.
- [ ] The carry page gone, its items in their home, the backlog on `records`. _Why:_ the sync by hand ends.
- [ ] AGENTS.md split, a bootstrap on `main` and its body on `records`, imported by `CLAUDE.md`, a session in every worktree
      reading both: tried in a session, and the bootstrap's words for a fresh clone. _Why:_ rules change without a carry,
      and stay findable.
- [ ] `slice start` leaves a pointer where the draft was: a test. _Why:_ one plan, not two.
- [ ] Each move's first archive merges clean, and a check refuses a change on `main` to a moved file outside an archive's
      merge: tests, and the first archive after the moves. _Why:_ one home stays one home.
- [ ] A reference form, written once in the guide, and a check that resolves every reference and relative link on both
      branches, refusing one that resolves on neither: tests, and its run in the daily's part 3. _Why:_ a broken link is
      found by a check, not a reader.
- [ ] Reviewed and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The homes** (devalbo: "Yes, take the table (Recommended)"):

   | Kind                                                      | Home                            | Why                                                                                                              |
   | --------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
   | Code, its tests, its schemas, its scenarios (`features/`) | `main`                          | read at checkout, checked by `pnpm check`; and `slice-lifecycle.md`, which a test holds to the code (cl-rp1's 1) |
   | AGENTS.md's bootstrap, CLAUDE.md, the README              | `main`                          | a session and a fresh clone find them at the root (Design 4)                                                     |
   | AGENTS.md's body, `AGENT_CONDUCT.md`                      | `records`                       | rules that change between slices, read at each session's start by import (Design 4)                              |
   | A started plan (`docs/dalbo/plans/`)                      | its slice's branch, then `main` | the slice's own, landed with it                                                                                  |
   | A plan draft                                              | `records`, until `slice start`  | written before there's a branch; then a pointer (Design 6)                                                       |
   | The backlog (`docs/requirements.md`)                      | `records`                       | planning, not code, changing between slices (devalbo: "Move to records")                                         |
   | The review briefs                                         | `records`, with the processes   | about every slice, not one; made one with the process it repeats (Design 5)                                      |
   | The guide, the catalog                                    | `records`                       | kept between slices                                                                                              |
   | Messages, slice folders, souls, dailies, roadmap, logs    | `records`                       | the system of record                                                                                             |

   **Moving a home isn't moving a file back** (devalbo asked "is it weird to fann stuff from main back to records?"): the
   archive already merges `records` into `main` at the same paths, so a document whose home becomes `records` is written and
   edited there from then on, and `main`'s file becomes the archive's copy at the next archive. Nothing is deleted from
   `main`; nothing flows from `main` to `records` but the first write of each moved file.

2. **One copy on purpose: the archive.** `records` merged into `main`, so `main` has a snapshot for `dalbo-init` and
   `dalbo-work`, each archived file a copy whose source is `records`. Said in `homes.md`; never edited on `main`.

3. **References across branches** (Q5): a Markdown link whose text is `<branch>:<path>#<anchor>` and whose target is that
   branch's file on GitHub, so it's a link wherever it's read and the check reads the branch and path from its target
   (cl-rp1's 6: the bare form isn't a link, and a URL names the owner and the repo, which item 97's several repos will need). Within one branch, a relative link as now. The guide's concepts, a new entry beside "Repo",
   so items 27 (references) and 97 (several repos) start from the same form.

4. **AGENTS.md: a bootstrap on `main`, its body on `records`** (devalbo: "Thin on main, body on records (Recommended)").
   `main`'s `AGENTS.md` keeps what a session needs before it can read `records`: ask which soul, check `DALBO_CLANKER`, where
   the records worktree is and how to make it (`git worktree add ../dalbo-mono-repo-records records`), and an import of the
   body. `CLAUDE.md` imports both: `@AGENTS.md`, then `@../dalbo-mono-repo-records/docs/AGENTS.md`, a relative path that works
   from every worktree here, each a sibling of the records worktree. A rule then changes on `records`, and every session reads
   it at its next start, with no carry. **A fresh clone** gets the bootstrap alone until the records worktree is made, and the
   bootstrap says so first. **To find out at the build:** that Claude Code's import follows a path outside the repo's folder,
   and what it says when the file isn't there; tried before the move, in a scratch folder.
   **The import stays the records worktree's, live, "for now"** (devalbo, after cl-rp1's 3: "let's do 2 for now, but that's
   going to imply some setup on a fresh checkout to a new machine"), knowing what cl-rp1 found: Claude Code asks once in
   each worktree before importing a file outside it, a "no" disables it for good, and a missing file isn't said. So:
   - **the bootstrap says, first, how to set up a fresh checkout:** make the records worktree beside it, start the session,
     and answer yes to the import, once per worktree;
   - **and how to see it worked:** a line in the body the session can be asked to repeat, so a silent skip is found;
   - **`main`'s archived `docs/AGENTS.md`, `@docs/AGENTS.md`,** is the fallback named in the bootstrap, should this be
     changed later.
     **`AGENT_CONDUCT.md` follows the body to `records`** (devalbo: "follow the body to records, but a lot of rules about
     "how to do things" should really be in a linked process document anyway"): at the move, each of its and AGENTS.md's
     rules is sorted: a rule stays, short, and a "how to do things" goes to the process document it belongs in, the rule
     linking to it.

5. **The review briefs** join the guide's processes on `records`; **`slice-lifecycle.md` stays on `main`** (cl-rp1's
   round 1, 1: `sliceLifecycle.test.ts` holds it to `sliceSchema.ts`'s table, `moon.yml` lists it, and `sliceSet.ts` prints its
   path), its process words referring to the guide's. For the briefs: where a brief and a process say the
   same, one keeps the words and the other refers to it, by reference, as Design 3 has it.

6. **A started plan's draft becomes a pointer** (devalbo: "Replaced by a pointer (Recommended)"): `slice start` writes, in the
   draft's place, one line naming the started plan, `<branch>:<path>`, and the slice's folder keeps it. One plan. **A draft from anywhere else** (`--plan-from` a path not
   under `slices/<slice>/`) is left as it is, and `slice start` says it left it (cl-rp1's 7).

7. **The check:** reads both branches' trees from git through two new `Code` methods, a tree's paths and a file's text at a
   ref (cl-rp1's 4; git only behind its interface),
   and resolves every relative link and every reference in `docs/`, on each branch, saying the file, the line and why. Run in
   the daily's part 3, in place of reading links by hand, and **never in `pnpm check`** (cl-rp1's 4): `main`'s verdict would
   hang on `records`' tip, and a CI has no `records` of its own.

8. **How a home moves, so the archive merges clean** (cl-rp1's round 1, 2): `records` has never held these files, so a
   file first written there differently from `main`'s is an add/add conflict at the next archive. So a move is:
   1. **written on `records` byte for byte as `main` has it,** in its own commit, so the archive's first merge of it adds the
      same file on both sides and merges clean;
   2. **edited only on `records` after,** `main`'s file changed only by an archive's merge: **a check holds it,** listing
      each file `homes.md` gives to `records` and refusing a commit on `main`'s line that changes one outside an archive merge;
   3. **made after slice-012b and slice-017 land,** both of which change AGENTS.md and the backlog on their branches: the
      moves start from `main` with them in, so no branch in flight still edits a moved file.
      **The moves themselves,** once the homes are settled: each a commit of its own on the branch that loses the file, and a reference
      left where it was read from. AGENTS.md's pointers and the guide's links rewritten to references.

9. **Not here:** what a substore is (item 95); several repos (item 97); a store's pages (slice-003a3's, already rendered
   where their facts are). **No dependency added or upgraded.**

## Implementation steps

1. `homes.md` written (Designs 1, 2).
2. The reference form in the guide (Design 3).
3. The check, its tests, in the daily (Design 7).
4. AGENTS.md's import tried in a scratch folder, then the split (Design 4).
5. After slice-012b and slice-017 land, the moves, a commit each, byte for byte (`AGENT_CONDUCT.md` with them, its
   procedures sorted into the processes), and the check that a moved file changes on
   `main` only by an archive: the backlog, the review briefs (Designs 1, 5, 8).
6. `slice start`'s pointer (Design 6).
7. The docs review, the closeout.

## Validation

`pnpm check`, and the check run over both branches before and after the moves: the count of broken links, before, to none
after.

## Timings

The check's run time over both trees.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes.

## Closeout

Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (merging.md 5).

## Retro

Written after the closeout, in `retro.md` beside it (merging.md 5).

## Review

The reviewers' reports, their answers, and the maintainer's answer to each finding, verbatim and dated.

## The story so far

- **2026-12-15:** A first version, drafted by cl-albo1 at devalbo's asking, from the day's broken links, the carry page and
  the archive's one-way merge.
- **2026-12-15:** Added by devalbo, slice-019, `X8qyYrQb`.
- **2026-12-15:** devalbo interviewed, all six answered: the backlog to `records`, a draft a pointer, `<branch>:<path>#anchor`, the archive one way, AGENTS.md a bootstrap on `main` with its body on `records`, the table taken.
- **2026-12-15:** cl-rp1's round 1 (msg 78): changes at 1 and 2. 1, 2, 4, 6 and 7 settled by the planner (`slice-lifecycle.md` stays on `main`; a move byte for byte, after 012b and 017, a check after; the check out of `pnpm check`; the reference a link; a draft elsewhere left); 3 and 5 asked of devalbo: the import live from the records worktree "for now", a fresh checkout's setup said; `AGENT_CONDUCT.md` to `records`, its procedures to the processes.
- **2026-12-15:** cl-rp1's round 2 (msg 79): **approved**, 1 and 2 in (2 tried in a scratch repo: byte for byte merges clean); 6 rides, for item 97: a GitHub target naming this repo's owner breaks for a fork and for a repo that brings dalbo in.
- **Waits on:** a builder (devalbo's); slice-012b and slice-017 on `main` before the moves (a slice each).
- **Next:** devalbo names its builder; then `slice start`.
