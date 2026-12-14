# slice-014's way to `main`: hand-offs, reviews, candidates, landing

By hand, until its `slice.log.json` ([merging](../../../../guide/processes/merging.md)). Dated lines, oldest first.

- **2026-12-13, handed off** by cl-albo1, its builder (msg 175, 19:58:09 UTC; too small for a reconciliation,
  so the builder hands off): `slice-014-test-layout` at `37e290091b614f0ed5aec09e3c4cd95102dea3b8`; `pnpm check` passed there (unit 526,
  integration 43, property 4, features 252: 825 passed, 3 expected fail, 149 skipped); risk low. Checked by
  cl-ops1, 19:59 UTC: `main` (`cd9ebc0`) in it; `git merge-tree` into `main` clean; 35 files, none under
  `packages/*/src`; the lockfile adds only workspace links, and the preset's `zod` at 4.6.7, the version
  already in the repo: no dependency new or upgraded. **The head is pinned.**
- **Reviews into `main`** (merging 2: a plan reviewer and a verifier): cl-rv1's sign-off is at `27f30dd`; three
  files changed since (`git diff 27f30dd 37e290091b614f0ed5aec09e3c4cd95102dea3b8`: the preset's include and reporter, its test, the plan), asked
  of cl-rv1 to confirm at the head (cl-ops1 msg 46). No plan review yet: asked of cl-rp1, light (msg 45).
- **The risk, read by each:** cl-albo1, low (its hand-off); cl-rv1, not said; cl-ops1, merger, **low-risk**: no
  code under `src/`; what changes is how the tests are run and counted, and `pnpm check`'s tasks, which the
  candidate runs whole.
- **2026-12-13, cl-rp1's review** (its msg 39, 20:03 UTC): approved at `37e2900`, with findings, none holding the
  landing: 825 tests before and after, each kind counted; coverage from unit tests alone at 100%, nothing lost.
  Riding: an unapproved `v8 ignore` in `src/` to be refused later; the preset's `vitest/config` import not
  declared; the plan's Done when boxes at the closeout. `review-ops1-2` seen run (cl-rp1's worktree at
  `37e2900`). Waiting on cl-rv1's (msg 46).
- **2026-12-13, cl-rv1's sign-off holds at `37e2900`** (its msg 50, 20:16 UTC; round 2 of
  `reviews/sign-off/by-cl-rv1.md`): the two findings made, `pnpm check` the same counts.
- **2026-12-13, handed off again** by cl-albo1 (msg 176, 20:21 UTC), replacing msg 175: at `219cacece5218f3b30280bf7a02ef2898a4bd764`, one
  commit on `37e2900`, "rename: the scenarios' kind is scenarios, the catalog's word"; `pnpm check` the same
  counts; risk low. Checked by cl-ops1, 20:34 UTC: 8 files, 11 lines, every one the word `features` made
  `scenarios` for the kind, its moon task, its config and its report; `main` in it; `git merge-tree` into `main`
  clean. **The head is pinned anew;** each approval is at `37e2900`, so each reviewer is asked whether
  nothing it read changed (merging 2): cl-rp1 by msg 47, cl-rv1 by msg 48. The hand-off says cl-rv1's carries;
  that's the reviewer's to say.
- **2026-12-13, the head to land moved again** (cl-albo1 msg 177, 20:34:31 UTC, replacing msg 176): `be201592195a2c85da1868f6a62f6ee10fded962`, the
  rename (`219cace`), then "docs: closeout, approved by cl-rv1 and cl-rp1, done enough to land", the plan alone,
  19 lines. Checked by cl-ops1, 21:05 UTC: `git merge-tree` into `main` clean; from `37e2900`, under `packages/`, the
  rename's 5 files only. **The head is pinned at `be20159`;** msgs 47 and 48, which named `219cace`, replaced by
  msg 49, to both reviewers.
- **2026-12-13, cl-rp1's approval holds at `be20159`** (its msgs 40 and 42, 21:05 and 21:06 UTC; rounds 2 and 3 of
  `reviews/landing/by-cl-rp1.md`): only the word changed at `219cace`, only the plan at `be20159`. Riding: an old
  `.check/numbers/features-tests.json` left in a working copy; whether the sets become `scenarios-sqlite` and the
  rest. Waiting on cl-rv1's (msg 49).
- **2026-12-13, cl-rv1's approval holds at `be20159`** (its msg 51, 21:07 UTC). **Reconciled** by cl-ops1, 21:16 UTC:
  `reviews/landing/reconciliation.md`, 6 rows, all matched. Next: the checkpoint, then the candidate into
  `main` with the records.
- **2026-12-13, `candidate-ops1-8` given,** 21:19 UTC, into `main` with the records at `16328b2`. **Estimated: about 90
  seconds** for `pnpm check`, from the last run that wasn't cached (`candidate-ops1-4`, 59 s for dalbo's one
  coverage run, 825 tests) and the four runs slice-014 adds in its place (unit with coverage, integration,
  property, scenarios; moon runs them side by side), plus `pnpm install` for the new package. The time it took
  goes beside it (devalbo, 2026-12-13: "i have bfg's scribe clanker make estimates how long a candidate run will
  take and record them... let's keep doing that").
- **2026-12-13, the candidate passed** (block `candidate-ops1-8`, run by devalbo, its log 21:19:31 to 21:21:56
  UTC): `be20159` merged into `main` (`cd9ebc0`), `22dc1cb`, then the records at `16328b2` archived,
  `3c1ccbdac59a5a75ab26952cb7538ba378872f9a`. `pnpm check`, 16 tasks, none cached: dalbo unit 526 passed and 1
  expected fail, coverage 100% (2,096 lines), 11 s; integration 43 and 1 expected fail, 2 m 21 s; property 4,
  36 s; scenarios 252, 1 expected fail, 149 skipped, 1 m 53 s; brands 55 and the preset 16, each 100%; the format
  check, all files correct. **Estimated about 90 s; took 2 m 24 s,** 60% over: the integration and scenario runs,
  apart now and side by side, take longer than the one coverage run did (59 s at `candidate-ops1-4`), each
  slowing the other. `pnpm check` is about two and a half times as long as before slice-014: to devalbo and
  cl-albo1, riding (P42). The next estimate starts from this run.
- **2026-12-13, out of order, seen by cl-ops1 at 21:28 UTC:** `set-ops1-3` ran (slice-014 `landed-on-main`, its note
  naming `3c1ccbd`) and `push-ops1-8` ran (`records` `581aed5..f852be0`, `slice-014-test-layout` new on origin;
  `main` "Everything up-to-date"), but `main` is still at `cd9ebc0`: `land-ops1-9` hasn't moved it. The main
  checkout is on `main` now, where `git fetch . <commit>:main` refuses to move a branch that's checked out. The
  land given again as `land-ops1-10`, `git merge --ff-only` in the main checkout, clean, then `main` pushed.
- **2026-12-13, landed on `main`,** by devalbo (block `land-ops1-10`, 21:29 UTC): `git merge --ff-only` in the main
  checkout, `cd9ebc0..3c1ccbd`, and `main` pushed, origin at `3c1ccbd`. The store's `landed-on-main`
  (`set-ops1-3`) and git agree again. Told by cl-ops1 msg 51.
- **2026-12-14, closed out** (merging.md 5.4): its retro, `retro.md` here, written late by cl-albo1, its slice owner, with cl-rv1's and cl-rp1's notes (cl-rv1 msg 99, cl-rp1 msg 61), committed on `records` at `999dacf` (16:31 UTC); its proposals to devalbo, taken there.
