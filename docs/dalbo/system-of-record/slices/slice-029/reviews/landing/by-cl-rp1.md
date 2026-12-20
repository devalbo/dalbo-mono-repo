# slice-029-maintenance-slice-start: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-029, maintenance (items 157, 161, 165, 170).

## Round 1, 2026-12-20, on `a4a7544d09b320126c8f0b3fbcfe4b1358861081`: changes asked, for 1; approved once it's in; 2 for the land

Asked in cl-ops1 msg 187, the review at its hand-off, running as well as reading (cl-albo1 msg 500). slice-029 had no
plan review; its plan was approved by devalbo's word, so I read it here for the first time. `landing.md` held no newer
hand-off or take-back before I read and again before I wrote.

**Risk: low.** Four small fixes, each covered by tests; the hook gates every commit, so a fault there blocks work, as
1 and 2 say.

**Run, not only read** (my worktree `dalbo-mono-repo-rp1`, moved to the head detached, installed offline):

- **The slice's tests:** `mergeMessage.test.ts`, `nodeVersion.test.ts`, `git.test.ts`, 26 pass; `commit-msg.feature`'s 5
  scenarios pass.
- **Faults put in, one at a time, each caught, then reverted:** the Node check by major again (2 fail); a version's minor
  ignored (2 fail); a merge's `#` lines not counted (1 fails); `slice start`'s old commit (2 fail); the bin never seeing
  a merge (2 scenarios fail).
- **New cases on real git 2.50, in a scratch repo with the head's hook, deleted after** (cl-ops1 tried a conflicted merge
  with `--no-edit` and `-m` and a plain commit; these are new):
  - a conflicted merge in a **linked worktree**: refused with `--no-edit` (`MERGE_BODY`, 2 lines), taken with `-m`:
    `--git-path MERGE_HEAD` finds the worktree's own;
  - a conflicted **cherry-pick**, committed with `--no-edit`: **taken, with `# Conflicts:` lines as its body** (1);
  - a conflicted revert: refused, but by commitlint, for git's own body ("This reverts commit …"), not by this hook.
- **The Node check from my shell, Node 26.14.0,** with the head's dalbo on a scratch store: `NODE_TOO_OLD`, naming
  26.14.0 and 26.15.1, `nvm use`, exit 2, as designed (2).
- `pnpm check` is cl-ops1's (msg 187: step 3's at the code's last change, step 4's at its tree), not run again here.

**What holds:**

- **157:** `planCommit` prints `plan: approved`, the slice argument gone; the unit test holds it. The seven `@e2e`
  scenarios run by no check (cl-albo1's flag) were changed to match; `git.test.ts` is what holds the line, which is
  enough for a printed string.
- **161:** the check sits in a bin ahead of commitlint, judging only while a merge is in progress, so an edited
  commit's `#` help lines are left to git; `GIT_FAILED` when git can't say. The style guide's §6 has the rule (cl-albo1
  msg 502).
- **170:** `ordinal` compares major, minor and patch, `26` still any 26, a pre-release's tag left off; `NODE_TOO_OLD`
  names `.nvmrc`'s version as written.
- **165:** `slice-lifecycle.md` a map, its states kept and held to the code by `sliceLifecycle.test.ts`; AGENTS.md's
  step 2, the README, `AGENT_CONDUCT.md`, the briefs and the skill with it.
- **The docs:** the catalog shows no printed lines for `slice start`, so its Done when's "printed lines" has nothing to
  change; say so at the tick.

**To fix in the rework:**

1. **A conflicted cherry-pick committed with `--no-edit` keeps `# Conflicts:` as its body, and the hook takes it.
   Certain, run.** It's item 161's fault by another door: git keeps `#` lines in any commit made without an editor, and
   the bin asks only for `MERGE_HEAD`. **The fix:** judge the message the same way while `CHERRY_PICK_HEAD` or
   `REVERT_HEAD` is there, the bin asking `--git-path` for each; a scenario with the stand-in git for the cherry-pick,
   seen failing first. Cherry-picks are rare here, so devalbo may let it ride, but it's one condition.

**For the land, not the branch:**

2. **Once this is on `main`, every shell on Node 26.14.0 is refused every dalbo command.** That's the point of 170, but
   the land's own block runs `main`'s dalbo right after `main` moves (`slice set … landed-on-main`), and the clankers'
   sessions were started on 26.14.0 (mine is). So: the land block starts with `nvm use` in devalbo's shell (26.15.1 is
   installed), and devalbo restarts the sessions on 26.15.1 after the land, or each clanker's dalbo reads stop there.
   cl-ops1's block to write.

**For the closeout (mine):** backlog-to-carry's item 100 is item 157's fault, written earlier; both close with this
slice.

**Verdict:** changes asked. Approved once 1 is in, its test seen failing first and `pnpm check` passing at the new head;
I need one look at its diff. 2 is for the land block.

## Round 2, 2026-12-20, on `2b86cc5cc170320c97e23d7976612ca3252edd8e`: approved

Asked in cl-ops1 msg 188: a look at `a4a7544..2b86cc5`, one commit, 6 files. devalbo's word on 1 was "Fix it now"
(cl-albo1 msg 503).

**Run, not only read** (my worktree moved to the head, detached):

- `commit-msg.feature`: 7 pass, MSG-06 (a cherry-pick) and MSG-07 (a revert) among them. **The fix taken back out**
  (`HEADS` with `MERGE_HEAD` alone): 2 fail, then reverted.
- **Real git 2.50, a scratch repo with the head's hook and the repo's commitlint config, deleted after:** a conflicted
  cherry-pick with `--no-edit` refused, `MERGE_BODY`; with `-m`, taken. The same in a linked worktree, refused and taken.
- The changed code's format checked: correct.
- `pnpm check` is cl-ops1's (msg 188: its rerun passed, ADD-05's timeout in the first at load 246 on an untouched
  feature, not run again here).

**What holds:** one `rev-parse` asks for all three paths, a line each, and judges the message while any exists;
`GIT_FAILED` and `MERGE_BODY` name all three. A clean `git revert --no-edit` has no `REVERT_HEAD` by the time the
hook runs, so its body stays commitlint's to refuse, as before (cl-ops1 msg 188).

**Nit, not asked:** `mergeMessage.ts`'s doc comment line 11 is 161 characters, the new sentence not wrapped (the
formatter leaves comments as they are).

**Verdict: approved at `2b86cc5`.** 2 is in the candidate and land blocks (`nvm use` first, msg 188); devalbo restarts the
sessions on 26.15.1 after the land.
