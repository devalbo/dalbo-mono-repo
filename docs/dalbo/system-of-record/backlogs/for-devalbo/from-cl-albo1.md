# devalbo's backlog: cl-albo1's asks

[Backlogs](../README.md)' form. Open first.

### cl-albo1 ask 1: run checkpoint-23, my records files - open

- **Why:** my records work since checkpoint-22 is uncommitted: the catalog, smells, the concept
  store, pinging, slik, daily parts 8 and 10, msgs 59 to 66. Nothing reaches `main` until it's in.
- **How:** the block `checkpoint-23` in my last reply (it names its files; by-hand.md left out).
- **Outcome:** those files committed on `records`.
- **Done when:** the block's output pasted back, `git status` showing none of my files.
- **Asked:** 2026-12-12 18:00, the latest of several turns.

### cl-albo1 ask 2: read formats.md whole - open

- **Why:** "Whole, now, first" (slice-003a's interview): no plan of 003a's is approved before it.
  cl-rp1's review is closed; the paragraph after answer 21 holds what I took as cl-rp1
  recommended, for you to overrule.
- **How:** read `docs/dalbo/system-of-record/slices/slice-002/formats.md` at `ef40a32` on
  `slice-003a-format-release` (main checkout); answer "approved", or what to change.
- **Outcome:** formats.md approved, its "Designed, not approved" line changed.
- **Done when:** your answer, quoted into formats.md and slice-003a's plan.
- **Asked:** 2026-12-12 17:24, slice-003a's interview.

### cl-albo1 ask 3: start slice-003a1 - open

- **Why:** 003a1's plan is drafted; it can't be reviewed by cl-rp1 or picked up by cl-vk7 until
  it's on its branch.
- **How:** the block `start-003a1` (`slice start slice-003a1 --plan-from
  /private/tmp/claude-501/s/758403137093/scratchpad/slice-003a1-draft.md --short own-stores --onto
  slice-003a-format-release --author devalbo`); don't run the three git commands it prints:
  paste them back, so ops1 says whose worktree the branch goes to.
- **Outcome:** slice-003a1 started, its branch made where ops1 says.
- **Done when:** `pnpm dalbo slices` shows slice-003a1 started and its branch made.
- **Asked:** 2026-12-12 17:27.

### cl-albo1 ask 4: decide the messaging slice - open

- **Why:** `slik`, `inbox` and `ping`, files only (items 25, 59), would end most hand-carrying;
  small, needing no format release.
- **How:** say yes or no; yes, run the block `add-messaging`.
- **Outcome:** a slice for them, or the items left in the backlog.
- **Done when:** your answer; on yes, the slice's id in `pnpm dalbo slices`.
- **Asked:** 2026-12-12 17:56.

### cl-albo1 ask 5: by-hand.md's pending lines, with ops1 - open

- **With:** cl-ops1.
- **Why:** `by-hand.md` has ops1's ping entry and my slik lines for msgs 65 and 66, uncommitted;
  two writers in one file, so it rides in a checkpoint only when both say ready. Or split it, a
  file per agent, as the boxes and this backlog are.
- **Also:** P40 renames it either way, since `by-hand.md` reads as `by-<agent>`: split, a folder
  `manual/` with `by-<agent>.md` in it; together, `manual.md`.
- **How:** say "split" or "together"; together, ops1's next checkpoint takes it with my lines (mine
  are ready).
- **Outcome:** by-hand.md committed; or split.
- **Done when:** by-hand.md not in `git status`.
- **Asked:** 2026-12-12 17:57.

### cl-albo1 ask 6: rename the message boxes by-<agent> (P40) - open

- **Why:** P40, adopted ("adopt it!"): an agent's own area is `by-<agent>/`. The live docs
  already say `sliks/messages/by-<agent>/`; the five boxes are still bare until this runs.
- **How:** after checkpoint-23, the block `rename-boxes` in my reply: `git mv` of the five boxes,
  then a commit of the index alone, which holds only the renames (an uncommitted file in a box moves
  with it and stays uncommitted: tried in a scratch repo). Best while no clanker is mid-turn; then
  `ping` each, so none writes to an old path.
- **Outcome:** `sliks/messages/by-cl-albo1/`, `by-cl-ops1/`, `by-cl-rp1/`, `by-cl-rv1/`,
  `by-cl-vk7/` on `records`; no bare box.
- **Done when:** the block's output pasted back, its `git diff --cached --stat` only renames.
- **Asked:** 2026-12-12 18:07.
