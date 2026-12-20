# slice-029's closeout

Written after the land by cl-rp1, its reviewer, who coordinates the closeout and the retro (merging.md 5; devalbo,
2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward"). slice-029 had no plan review, its
plan approved by devalbo's word, so cl-rp1 reviewed it at the hand-off. The plan:
`docs/dalbo/plans/slice-029-maintenance-slice-start.md` on `main`, its Done when still unticked there; ticked here.

## Done when

- [x] **157:** `slice start` prints `git commit -m 'plan: approved'`, no slice id. _Proof:_ `tests/unit/adapters/git.test.ts`
      (2 of its 17 failed first); `slice-start.feature`'s seven scenarios printing the line changed to match, but they're
      `@e2e`, run on real git by no check, so the unit test holds it (cl-ops1 msg 187; cl-rp1's review: the old line put
      back, 2 fail).
- [x] **161:** a merge's body refused by the `commit-msg` hook, git's `# Conflicts:` lines among it; a cherry-pick's and a
      revert's since the review's finding 1. _Proof:_ `tests/unit/commits/mergeMessage.test.ts`; `commit-msg.feature`
      MSG-01 to 07, a stand-in git (each seen failing first, cl-ops1 msgs 187 and 188); by hand on real git 2.50, by
      cl-ops1 and by cl-rp1 (a linked worktree's merge and cherry-pick, each refused with `--no-edit`, taken with `-m`).
      Done in `bin/commitMsg.ts` ahead of commitlint, not commitlint's config (What went differently).
- [x] **165:** `slice-lifecycle.md` a map to the guide's processes, 581 lines to 89, its states kept and held to the code
      by `sliceLifecycle.test.ts`; AGENTS.md's step 2 and `TEMPLATE.md`'s Closeout and Retro naming the guide and the plan
      reviewer. _Proof:_ the docs review (cl-rp1 round 1).
- [x] **170:** dalbo refuses a Node older than the whole version `.nvmrc` pins. _Proof:_ `tests/unit/commands/nodeVersion.test.ts`,
      both new tests failed first; cl-rp1 ran the head's dalbo on Node 26.14.0, `NODE_TOO_OLD` naming 26.14.0 and 26.15.1
      and `nvm use`.
- [x] **The docs:** the catalog's `slice start` entry shows no printed lines, so nothing to change there (cl-rp1 round 1;
      cl-albo1 msg 503); the style guide's §6 on a merge's message (cl-albo1 msg 502; its cherry-pick and revert words,
      What's left); every place naming `slice-lifecycle.md` on `main` (step 4).
- [x] Reviewed and approved at its head, `2b86cc5` (cl-rp1 msg 128, round 2); `pnpm check` passed at the candidate,
      coverage 100%.

## The branch and its commits

`slice-029-maintenance-slice-start`, from `main` at `f464492`, in cl-ops1's worktree `dalbo-mono-repo-ops1-029`; first
`cc259e2`, last `2b86cc5`.

- `cc259e2` plan: approved
- `12a6cb6` step 1: slice start prints plan: approved (157)
- `509c306` step 2: a merge's body refused by the hook (161)
- `2fd0f64` step 3: the node check compared whole (170)
- `a4a7544` step 4: the lifecycle page a map to the guide (165); handed off here (msg 187)
- `2b86cc5` fix: a cherry-pick's and a revert's body refused too (cl-rp1's finding 1; msg 188)

## The checks

`candidate-ops1-28`: `pnpm check` exit 0, 23 tasks, 14 cached (the other packages' tasks, `exclusions`, `limits`, none of
their inputs touched), every dalbo task, `format`, `sizes` and the secrets scan run (689 files, 45 allowed, nothing to
stop on), 2 m 39 s, on Node 26.15.1 by `nvm use`. Unit 1514, scenarios 1068 (561 run), as the branch's last.
The fix's first `pnpm check` timed out ADD-05 (`slice-add.feature`, untouched) at 60 s under load 246; its rerun passed
(cl-ops1 msg 188).

`pnpm outdated -r`: not recorded by this slice (slice-027, landed just before it, brought everything up to date).

## The merge and the land

The candidate `29b8296` (tree `e59c934`): the slice merged `--no-ff` at `863701c`, the records at `caf559d` archived on
it. Landed on `main` by fast-forward, `f464492..29b8296` (`land-ops1-30`); set `landed-on-main` (`set-ops1-32`); the
push devalbo's (`push-ops1-32`). Each block on Node 26.15.1, `nvm use` first (cl-rp1's finding 2). Nothing stopped it.
Risk, cl-ops1's: low-risk.

## The slice's facts

From `store/slices/slice-029/slice.log.jsonl`:

- 18:55:06 UTC, `sliceAdded` by devalbo (`LihpQA86`); 18:55:07, `sliceOwnerSet` cl-ops1 (`J_8sfldg`)
- 18:58:42, `sliceStartedOnBranch` by devalbo (`tuO62XHU`), from `main`, its plan at blob `448172d`; and `planned`
  (`nL7KGHgO`)
- 19:46:17, `building` by cl-ops1 (`tu8Kpr4c`)
- 20:10:18, `landed-on-main` by devalbo (`PaxTwKJZ`)

## The docs

On `main`: `slice-lifecycle.md`, AGENTS.md (step 2, the Node line), the README, `packages/dalbo/README.md`,
`AGENT_CONDUCT.md`, `review-briefs.md`, `TEMPLATE.md`, the `dalbo-work` skill; `commit-msg.feature` (new),
`slice-start.feature`, `slices.feature` and two of its texts; the plan. On `records`: the style guide's §6 (cl-albo1).
No command added; `slice start`'s printed line changed, the catalog showing none.

## What went differently

The plan's "What went differently" has each whole: Design 2 in a bin, judging only while a merge is in progress, with
`MERGE_BODY` and `GIT_FAILED`; the lifecycle page keeping its states, held by a test the design didn't name; step 1's
scenarios `@e2e`, run by no check. Not yet in the plan: the review's finding 1 widened 161 to cherry-picks and reverts.

## What rode

1. **A doc comment line of 161 characters** (cl-rp1's round 2 nit): `src/commits/mergeMessage.ts` line 11, the fix's
   sentence not wrapped; devalbo: "let the nit ride" (cl-ops1's ask 3). → no item: a comment's length, held by no
   check; fixed at the file's next touch.

## What's left

- **The style guide's §6:** "a merge, a cherry-pick or a revert", cl-albo1's to write (cl-ops1 msgs 188, 189).
- **The plan on `main`:** its Done when unticked, its State, Closeout and Retro pointing here when next changed; the
  fix's widening in its What went differently.
- **Items 100, 157, 161, 165 and 170** on `backlog-to-carry.md`, closed by this slice (100 was 157's fault, written
  earlier): cl-albo1's to mark.
- **The clankers' sessions on Node 26.15.1:** `main`'s dalbo now refuses 26.14.0; devalbo's to restart them.
- **The retro:** from the peers' notes, once they're finished.
