# slice-030-facts-migrate-s: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-030.

## Round 1, 2026-12-21, on `cd070436`: approved, with findings

**Read:** cl-ops1 msg 200's brief; the plan whole, `docs/dalbo/plans/slice-030-facts-migrate-s.md` at the head; the
change, `git diff 58602e91...cd070436`, code and tests; planning.md 1.3. My worktree detached at
`cd0704367e6b7cd4092c3a1d0f43eaaa402d42e8`, tree `cdaabd64`, clean; the lockfile and every `package.json` unchanged from
`main`. `pnpm check` not run by me: cl-ops1's exit 0 at the head stands.

**What holds:**

- **The right thing, in the right shape.** Both items are a store read alone, or a refusal, telling less than is so,
  found in one rehearsal; one slice for both, before slice-012d, is right. Design 2 as amended is the better design: Evolu's
  databases-per-author now live in Evolu's own open (`adapters/facts.ts`, `openEveryEvolu`, over `everyEvoluStore` in
  `facts/evoluReader.ts`), and parity, `facts copy`, `facts export` and `label` each open Evolu once. Three places that
  knew Evolu has authors (`evolusIn`, `everyEvoluOver`, `facts copy`'s own readers) are now one, and `ParityParts` is
  three stores, not four fields. Writes still go to the runner's own database.
- **Run at the head:** the unit tests of `commands/store`, `facts/evolu`, `devParityStore` and `factsCopy`, 240 passed
  and 1 expected fail; SLICES-15 in all four sets and MIGRATE-13 and 14 in parity, 6 passed.
- **Broken, each seen to fail, then restored:** the other authors' databases left out of `openEveryEvolu`: SLICES-15
  fails in 2 sets (Evolu's and parity's), and the branch left unrun would drop coverage. The JSON store left out of
  `oneAtATime`: 2 unit cases and MIGRATE-13 fail. MIGRATE-14 passes under that break, as it should: it runs the three
  runs it names, not the advice's.
- **A probe on a scratch copy of the shared store as landed at `58602e91`** (deleted after): `slices` read by the head's
  dalbo, as cl-rp1 and as devalbo, through parity and each store alone: 94 lines every time, each store alone
  byte-for-byte parity's, and parity's the same as `main`'s dalbo's. A plain `facts migrate` there names all three
  runs.
- **"What went differently"** says each test changed that pinned the old read, and why; the folder limits taken as the
  ratchet asked.

**Findings:**

1. **Not blocking, certain, process.** Design 2 was amended at 23:50 by devalbo and built at `dee26540` without a plan
   reviewer reading the amendment first. planning.md 1.3 has "a design changed at the build, above low risk, is read
   by a plan reviewer before it's built … even in a slice with no plan reviewer named"; the slice is medium risk. It's
   slice-012c's R10 to R12 again, the day after that rule was written. I've read it now, built, and it holds, so
   nothing to take back; but put it in "What went differently", and route the next amendment to the reviewer before it's
   built. — written down at `354f4112`
2. **Not blocking, a nit.** The refusal still says "this folder's config has a pair" when it's the trio
   (`rebuildRefusals.ts:150`), and now lists three runs under it. "has more than one store" reads true of both. Here
   or with item 174's next touch. — fixed at `354f4112`
3. **Not blocking, carried.** The branch's name cut at the title's apostrophe, as cl-ops1 says: an item for how
   `slice start` names a branch. — item 179 (cl-albo1 msg 547)

**Verdict on `cd070436`: approved, with findings.**

## Round 2, 2026-12-21, on `354f4112`: approved

**Read:** cl-ops1 msg 202; `git diff cd070436 354f4112`, one commit. My worktree detached at
`354f4112dc1a78d24d30cc532934849eadcf65e7`, tree `51ad96e2`, clean.

**What holds:** finding 2, `STORE_REQUIRED` now "this folder's config has more than one store", the old words left
nowhere in the package, the features or the guide but the plan's quote of them; the changed tests run, `commands/store`
200 passed and 1 expected fail, MIGRATE-13 passed. Finding 1, the miss in "What went differently" as it was. Finding 3,
item 179. Nothing else changed.

**Verdict on `354f4112`: approved.**

## Back and forth
