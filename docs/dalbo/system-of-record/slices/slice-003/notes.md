# slice-003's notes: dalbo runs its own merges: checks, hand-offs, candidates

Template: notes, version 3, 2026-12-09T23:48Z.

Author: cl-albo1. For: devalbo.

## The prompt

"i want to be able to run dalbo commands in this repo on itself, much like setting up slices"
(devalbo, 2026-12-10), asked after "do we have a merge process yet, with test stages, etc" (devalbo,
2026-12-09): there's one check (`pnpm check`), rules before a merge, and no candidate or test
stages; every merge so far is by hand.

Added by devalbo (`RCAvjfA0`), with three parts: slice-003a, checks and their verdict (`mW6gq0AS`);
slice-003b, hand-off and review at an exact head (`Sv9XwASq`); slice-003c, candidate and land
(`ActVPYuM`). Each part is designed in full when it's picked up, against this slice's design.

## What exists today

- **In this repo:** `pnpm check` (`moon run :typecheck :lint :coverage :format`, `.moon/tasks/checks.yml`),
  one level, no record of a run. The rules before a merge: a relied-on commit passes `pnpm check`;
  two fresh reviewers (cl-rp1, cl-rv1) before `main` (`docs/dalbo/review-briefs.md`); a closeout
  with the head, the check and the validation. Landing is `slice set --state landed-on-*`, run by
  devalbo. Test tiers: unit and integration; e2e planned (slice-002e).
- **In the archive, built and tested, not promoted** (promoted from the working copy,
  `dalbo-full-2026-12-05/packages/dalbo`, refactored as it moves):
  - **Checks and the verdict (003a):** `src/commands/all.ts` (`dalbo all`: every check through moon,
    the run recorded, the verdict), `runs.ts`, `verdict.ts`, `runCheck.ts`, `lastRun.ts`,
    `result.ts`, `times.ts`; their tests in `tests/unit/commands/`. Designs 002 (runs and missing
    data), 011 (times, trace, merges).
  - **Hand-off and review (003b):** `src/commands/handOffs.ts` (`dalbo handoff --risk … --head …`
    at a passing run's commit or `--docs-only`; `handoff show`; `review <hand-off> --verdict
    approved|changes-requested|rejected --commit …`; `handoffs`); tests `handOffs.test.ts`. Design
    016 (bfg's workflow), 020 §1–3.
  - **Candidate and land (003c):** `src/commands/merge/` (`candidate.ts`, `handedOff.ts`, `land.ts`,
    `progress.ts`, `record.ts`, `worktree.ts`): the merge built onto `main` as git objects, only
    handed-off tips taken (`NOT_HANDED_OFF`), checked in the merge worktree, each attempt and stage
    recorded; `land` fast-forwards `main`. Tests in `tests/unit/commands/merge/`. Designs 011, 012
    (merging safely), 020 §4–6.
  - **What 020 lists as missing,** among others: reviews asked and owed, findings and their
    resolution, approvals carried to a new head, the passed-not-landed refusal, the record commit,
    named candidate branches and history per try, retry of only what failed.
- **bfg-mono-repo's later practice** (`docs/principles/practices/MERGE_CANDIDATES.md`, at
  `bf3243008`): nobody merges into `main` by hand; a branch handed off at an exact head, quick check
  passed and reviews recorded there; one candidate of every ready branch, checked once in full in a
  worktree of its own; a record commit on top; a person lands it by fast-forward; a failure retried,
  fixed in place, or rebuilt, never patched in `main`; every try kept. Its reviews as logs
  (slice-390), approvals carried across re-pins where nothing read changed (slice-414).
- **This repo's by-hand steps until it's built:** `docs/dalbo/system-of-record/merging.md`.

## Acceptance criteria

1. Given a head, when `dalbo all` runs there, then every check runs through moon, the run is
   recorded at that commit, signed, and one verdict comes back; a check that couldn't run says so,
   never a pass.
2. Given a branch whose head passed, when it's handed off, then its exact head is recorded with the
   run; a branch that moved after its hand-off is refused by the candidate until handed off again.
3. Given a hand-off, when a reviewer gives a verdict, then it's recorded on that commit; changes
   asked block the branch from a candidate.
4. Given handed-off, approved branches, when `dalbo candidate` runs, then the merge is built onto
   `main` without touching main's folder, checked in full in a worktree of its own, and every
   attempt and stage recorded; a conflict names its branch and files.
5. Given a passed candidate, when `dalbo land` runs, then `main` is fast-forwarded to it and the
   landing recorded; the slices it carries move to `landed-on-main`.
6. slice-002 lands on `main` through `dalbo candidate` and `dalbo land`.
7. Every fact it writes goes to the JSON store (slice-002f) in parity with SQLite and Evolu, its
   shape in the combined format design with slice-002's.
8. Until each part is built, the same step is done by hand as `merging.md` says, and the command
   replaces exactly that step.

## Questions and answers

1. **The shape:** "A slice, three parts" (devalbo, 2026-12-09): (a) checks and verdict, (b) hand-off
   and review at an exact head, (c) candidate and land, each usable as it lands. Rejected: one
   slice with no parts; parts of slice-002.
2. **When:** "Next, beside 002" (devalbo, 2026-12-09): designed now, with slice-002's combined
   format design; built by cl-vk7 after slice-002a2, before slice-002f, so slice-002 lands through
   `dalbo candidate`. Rejected: after slice-002 lands; before everything.
3. **Which design:** "Archive's, bfg's as amendments" (devalbo, 2026-12-09): what's built and tested
   is promoted; bfg's later practices (the train, fix in place, the record commit) come as
   amendments, each asked. Rejected: bfg's from scratch; the archive's as is.
4. **Meanwhile:** "By hand, the same steps" (devalbo, 2026-12-09): `merging.md`. Rejected: merging
   as before.

5. **Records into `main`:** "archiving", not a candidate (devalbo, 2026-12-10: "it's more of an
   archival step since we're using data files to record history"; "use archive"); "Lighter: format
   check only"; "With each landing, and on demand". → `dalbo records archive`, in `merging.md`'s
   steps. The repo's `archive/` becomes `reference-implementation/` ("reference/, moved", then "how
   about /reference-implementation"), its own slice.

## Open

- **Its type:** three-part, as it adds facts and commands (contracts); its parts each designed when
  picked up.
- **Who runs `dalbo land`** (020's question 1): devalbo, as every git write is theirs; or a clanker,
  by policy, later.
- **bfg's practices, each to ask:** a record commit on the candidate; a merge train (every ready
  branch rides the next candidate); fix in place; named candidate branches and history per try;
  retry of only what failed; approvals carried across re-pins (bfg's slice-414); reviews as logs
  (bfg's slice-390, and this system of record's `reviews/`).
- **Where the candidate worktree lives:** `../dalbo-mono-repo-candidate`, one per repo.
- **Test stages:** a quick check at hand-off and the full check at the candidate; what's in each
  once e2e (slice-002e) exists.
