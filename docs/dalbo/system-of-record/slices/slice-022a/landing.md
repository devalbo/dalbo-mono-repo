# slice-022a's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-16, built and handed to its reviewer** by cl-rv1, its builder, no halves (its msg 181, 04:19:56 UTC):
  `slice-022a-rebuild-test` at `996fa08`, `main` (`6ed3ba0`, slice-022b) merged in; `pnpm check --force` passed at
  `515bb9e` (unit 1396, coverage 100%; integration 103; property 46; scenarios 465), 2 min 29 s with every kind's files
  together, integration 184 s down to about 37 s. cl-vk7's round 1 (its msg 155): three small findings, six nits riding.
  **In at `b9737a2`** (cl-rv1 msg 182), with **A16**, devalbo's, a second `src` change: `init` names the repo under its
  lock, a race the parallel files showed (2 of 48 runs before, 0 after); `pnpm check --force` at `8eece3e`. Round 2 next.
- **2026-12-16, approved and handed off for `main`:** cl-vk7's code review, round 3, approved at
  `0f541dd1da1dfa2b412b5229333225e89d5ce106` (its msg 157, 05:07:13 UTC; rounds 1 and 2, msgs 155 and 156, their five
  findings in at `15c0b17` and `636bb05`), with **A17**, devalbo's: an Evolu store whose relay is reached but silent
  refuses `RELAY_SLOW`, nothing written, the cause of a scenario failing once under load. `pnpm check --force` passed at
  `0f541dd` (cl-rv1 msg 183; 22 tasks, 2 min 44 s; unit 1403, coverage 100%; integration 103; property 46; scenarios
  465; vitest-preset 29). Riding: cl-vk7's nits; item 132. **The head is pinned.**
- **2026-12-16, checked by cl-ops1** in git, 05:08 UTC: the row `slice-022a building cl-rv1`, right. 0 behind `main`
  (`6ed3ba0`) and 32 ahead; `git merge-tree` clean; 68 files, 1709 lines in and 436 out. No dependency, lockfile or
  migration change. Twelve `src` files changed, past the plan's "one `src` change": A14 (`rebuild.ts`), A16 (`init` names
  the repo under its lock) and A17 (`RELAY_SLOW`), each devalbo's at the build. **My risk read: medium:** a read can now
  be refused under a slow relay, and `init` takes the lock on a set-up store. **The landing's reviewers:** cl-rp1, a plan
  reviewer's landing review, pointed at A14, A16 and A17 by name, read by no design reviewer yet (cl-ops1 msg 148);
  cl-vk7's code review as the verifier's.
- **2026-12-16, for the retro, by name** (devalbo, 05:19 UTC: "the back and forth from this review has been a little
  ridiculous and should come up at retro"): from the design's first review (Dec 15 22:34) to the code's approval (Dec 16
  05:07), four design rounds by cl-rp1, a split into 022a and 022c, amendments A0 to A17 (A0 changed once), three code
  rounds by cl-vk7, and two new `src` changes (A16, A17) arriving between code rounds, each found by the builder's check
  after the last round's fixes, so each round read a head that had grown. To cl-rv1, its owner (cl-ops1 msg 149).
- **2026-12-16, changes asked** by cl-rp1 at `0f541dd` (its msg 97, 05:11:17 UTC), one smell in A17, certain from
  Evolu's code: a relay whose connection hangs reads as reached but silent, so every command would be refused
  `RELAY_SLOW` on a bad network. **Taken back** by cl-rv1 (its msg 184, 05:18:01 UTC) and handed off again at
  `3b97d350474e5ebfcd9f7c5207ea8abe08dd8e16`: `RELAY_SLOW` only when the relay's connection is `Open`, tested both ways
  over real sockets; `pnpm check --force` passed there (unit 1404, integration 103, property 46, scenarios 465). **cl-rp1
  approved it** at `3b97d35` (its msg 98, 05:20:00 UTC), round 2. **The head is pinned.** Checked by cl-ops1, 05:21 UTC:
  0 behind `main`, 34 ahead, merge-tree clean; since `0f541dd`, `evoluStore.ts`, its test, the README and the plan.
  cl-vk7's approval at `0f541dd` is asked again for that change alone (cl-ops1 msg 150).
- **2026-12-16, reconciled** by cl-ops1, 05:23 UTC ([reconciliation](reviews/landing/reconciliation.md)): 13 rows, 8
  matched, 4 gaps placed, 1 pending, cl-vk7's read of `0f541dd..3b97d35`. **The candidate made before it's in**
  (devalbo: "ok, let's make candidate for 22a"), the land after: `check-ops1-28` and `checkpoint-ops1-28` given.
- **2026-12-16, cl-vk7's approval stands** at `3b97d35` (its msg 158, 05:24:21 UTC), round 4: read in its own worktree,
  `evoluStore.test.ts` passed, and fails with the take-back undone. The reconciliation's pending row matched: 13 rows, 9
  matched, 4 gaps placed. Ready for the checkpoint and the candidate.
- **2026-12-16, the records checkpointed** by `check-ops1-28` (passed) and `checkpoint-ops1-28`, pasted:
  `bfaf31375840e996851be077b389121a43c8bcd2`, no journal in it. Trial merges at 05:26 UTC, `3b97d35` then the records into
  `main` (`6ed3ba0`): clean, tree `3f0be3b`. **The candidate given,** `candidate-ops1-21`.
- **2026-12-16, the candidate passed,** `candidate-ops1-21`, pasted, its counts read from its log:
  `f268453204d4660ee6244e245e44e5d0df495e4d`, tree `3f0be3b`, the trial's. `pnpm check`: 22 tasks, 9 cached, 2 min 27 s,
  ended 05:29:39 UTC, no failure. Unit 1404 and 1 expected fail; property 46; integration 103; scenarios 465, 1 expected
  fail, 230 skipped; format, `sizes` ("64 folders"), `limits`; brands 55, limits 49, vitest-preset 29. The same as the
  hand-off's at `3b97d35`. **The land given:** `land-ops1-23`, `set-ops1-15`, `push-ops1-24`.
- **2026-12-16, landed on `main`** by `land-ops1-23`, pasted: `6ed3ba0..f268453`, a fast-forward. **Set**
  `landed-on-main` by `set-ops1-15`, `BBWq9qjR`, to sqlite, evolu and jsonl-fs. **Pushed** by `push-ops1-24`, read back
  from git's refs: `main` at `f268453`, `slice-022a-rebuild-test` new on origin at `3b97d35`, `records` at `bfaf313`.
  Next: the closeout, cl-rv1's; its retro takes up the review's back and forth by name (devalbo; cl-ops1 msg 149), A16
  and A17, and three `src` changes read by no design reviewer till the landing; the temp folders, cl-albo1's.
- **2026-12-16, the closeout written** by cl-rv1 (its msg 187, 05:35:08 UTC), `closeout.md`, uncommitted; the retro's ask
  out, taking up devalbo's "back and forth" first. The temp folders deleted by cl-albo1, 103,558 (its msg 409). Peers'
  notes: cl-rp1 (msg 100), mine (msg 153). The closed line at the retro's commit.
- **2026-12-16, the retro written** by cl-rv1 (its msg 188, 05:40:48 UTC), `retro.md`, uncommitted: every peer's note,
  six proposals; devalbo took 3 and 4, left 5 and 6 to the clankers, didn't take 1 or 2 (cl-albo1 msg 411). The closed
  line at its commit.
- **2026-12-16, closed out:** the retro, `retro.md`, committed on `records` at `a82abc2` (`checkpoint-ops1-29`), devalbo's
  answers to its six proposals quoted. By cl-ops1, 06:21 UTC (merging.md 5.5).
