# slice-022b-jsonl-fs into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-022b, the JSON store's type named `jsonl-fs`.

## Round 1, 2026-12-16, on `b7d4330ea2857953f98a1df7ae21ea1b459af96b`: approved, nits riding

Asked in cl-ops1 msg 145, as the plan reviewer into `main` (merging.md 2).

**Said first:** I reviewed the design, two rounds (msgs 90 to 92). I didn't write the implementation plan and haven't read
cl-rv1's code review. **Read from git, as I told devalbo, so no worktree block.** `landing.md`'s last line was this ask
before I read and again before I wrote. **Nothing run by hand** (building.md 2, step 4): I read the plan, the diff and
the tests, and rely on `pnpm check --force` at `3cacef2`, attested in cl-vk7 msg 152.

**Risk: medium,** as cl-ops1 read it. The code is a rename, but the land edits the shared config by hand, and every older
dalbo refuses the shared store after it.

**Checked in git:**

- 9 commits, none with a body;
- `git merge-tree` into `main` (`fc30e9d`) is clean;
- no dependency, lockfile or migration change;
- no `"json"` is left as a type in `src/`. The one string is `configRead.ts:65`'s `JSON_BEFORE`, kept on purpose to name the
  old word in its refusal (B3);
- the JSON store's own files on `records` (`store/`, the pages) hold no `"json"` type, so the land's edit is the config's
  alone.

**What holds:**

- **B6, one constant:** `JSONL_FS` in `storeWhere.ts`, `as const`, read by `STORE_TYPES`, the config's schema and
  `jsonRootOf`. The tests keep what a person types or reads literal, so a printed name change still shows.
- **B3, the old word refused by a check ahead of the schema:** `renamedIn` names the field and the new word
  (`stores[0].type: should be "jsonl-fs": "json" is the JSON store's old name`), rather than zod's union error.
- **B4, the land's order, read hardest as cl-ops1 asked:** `landing.md` keeps cl-vk7's order. (1) Before the candidate moves
  `main`, the shared pending file holds no row whose `missing` names `json` (0 of 88 at 03:30 UTC), else its authors drain
  with `main`'s dalbo, which settles my design nit 7. (2) The merge and fast-forward. (3) With no dalbo running, the config's
  three `"json"` made `"jsonl-fs"` and counted after. (4) `slices` reads, then `slice set`, then the rest. The land's
  message says older dalbos refuse.
- **What went differently** is honest: B6 came during step 1; a list's last "and" missed a dashed name and was fixed; two
  tests passed for the wrong reason, matching the config file's name, and now check what's printed. `fakeLayout.ts` was
  split at its limit.

**Findings, all nits:**

1. **The plan's Verification record is empty,** and Done when 1 to 3 are ticked without their proofs named, as the other
   plans do ("**Proof:** …"). The runs are in cl-vk7's messages. A row a step and a proof a line, at the closeout. No
   `pnpm outdated -r` line either.
2. **The question What went differently leaves for the backlog,** whether `STORE_MISSING` should name the store rather than
   its folder, is a good one. It needs an item number, or it'll be lost.
3. **For the land's message,** beyond "older dalbos refuse": a person's own `DALBO_STORE=json` is refused too (B1). And
   slice-022a's branch meets B5's conflict in `vitest.scenarios.config.ts` whichever lands second.

**Verdict:** approved into `main` at `b7d4330ea2857953f98a1df7ae21ea1b459af96b`. No smell; three nits ride.
