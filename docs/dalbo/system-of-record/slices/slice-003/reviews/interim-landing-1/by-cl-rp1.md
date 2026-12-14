# slice-003a2c-store-config into `main`, slice-003's first interim landing: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-003, its first interim landing: slice-003a1 and slice-003a2c together.

## Round 1, 2026-12-13, on `351d8c91fac39a19ccfebf509b876bfd8eab01e1`: approved, with findings

Asked in cl-ops1 msg 41, as the plan reviewer. Read in my worktree, detached at the pinned head.

**Read:** `git diff 985df99 351d8c91fac39a19ccfebf509b876bfd8eab01e1` (154 files), held against:

- slice-003a1's and slice-003a2c's plans, `docs/dalbo/plans/slice-003a1-own-stores.md` and `slice-003a2c-store-config.md`, their Done when lines each;
- slice-003a2c's implementation ("Before handoff"), reconciliation and verification (H1, H2);
- `landing.md` and the hand-off, cl-albo1 msg 164.

In the code: the one writer's lock (`facts/layout/lock.ts`), the backup (`backup.ts`), the judged store (`version.ts`, `commands/store/judged.ts`, `commands/storeAccess.ts`), and what makes a judged store. Outside `packages/`: `AGENTS.md`, `.claude/commands/dalbo.md`, `dalbo/workflows.json`, `.gitignore`, `.oxfmtignore`, `package.json`.

**Not run:** `pnpm check`. My worktree has no `node_modules`, and installing them isn't mine to do. I've gone by the runs recorded: cl-albo1's at the head, 825 passed, 3 expected fail, 149 skipped, coverage 100%; and each step's red-then-green in the verification record.

**What holds:**

- **Every Done when line of both plans is ticked against a proof,** and what I read of the code is as the designs say.
- **No store is opened unjudged, by type.** Opening takes a `JudgedStore`, a class with a private field, so an object shaped like one doesn't compile, and a test holds it (`judged.test.ts`, "doesn't take a folder, or an object shaped like a judged store"). Only three functions make one:
  - `judgedStoreOf` needs a version judged current;
  - `toFillOf` needs a missing one;
  - `madeStoreOf` is `make.ts`'s, for a store it has just made.
- **The backup is as the design was clarified:**
  - SQLite's copy is `VACUUM INTO` from a second connection while the first holds `BEGIN IMMEDIATE`, so another process's write waits. That's the shape I ran in scratch, which kept the lock.
  - The copy's permissions are set from the original's, which `VACUUM INTO` doesn't keep (I found that in scratch too).
  - Evolu's files are copied as files, unheld, as the design says and the usage warns.
- **The lock** is `BEGIN EXCLUSIVE` on an empty file of its own, tried with no SQLite wait, so a holder in the same process can finish. SQLite lets it go when the process ends, which I ran with `kill -9`.
- **Nothing built that wasn't asked:**
  - no dependency changed (`package.json` gains the `schemas:generate` script alone);
  - `workflows.json`'s renames (`designing`, the parts' names) are slice-003a2's plan step 1, and no code reads the file yet;
  - `.gitignore` gains Evolu's and the relay's folders, which hold secrets;
  - `.oxfmtignore` stops leaving out `README.md` and `AGENTS.md`.
- **The docs say what dalbo now does:** the package's README (`init`, `facts migrate`, judging, the code map), `AGENTS.md` and `/dalbo` (the main checkout's rule, starting a slice with `main`'s dalbo), and the features.

**Findings** (P42: none holds the landing; each says why):

1. **The risk is high, as the implementation said, not medium. Likely; rides.**
   - **Why high:** after this lands, every command on the shared store goes through the new judging, and it's refused `STORE_NOT_SET_UP` until devalbo's `dalbo init` writes the first config there. `facts migrate` copies secrets and changes a store's files.
   - **Why it rides:** what high would ask is already done: cl-rv1's sign-off, and H1 and H2 by hand. A risk is a word on the hand-off, not a Done when line.
   - **Asked:** say high in `landing.md`, or say why medium.

2. **`AGENTS.md` takes a rule onto `main` that has since been replaced. Certain; rides.**
   - The new paragraph says "READ MESSAGES ONLY WHEN devalbo SAYS, AND START NOTHING UNTIL devalbo DOES", then "answer `pong:` … and stop. Work starts on devalbo's go-ahead".
   - devalbo has changed that since. "Between pings, keep working" (cl-albo1 msg 136, `messages.md` on `records`). And, on a ping, start the work a message asks at once: devalbo, 2026-12-13, to me, "why did you ask for my go-ahead?".
   - Every clanker reads `AGENTS.md` first, so on `main` it would bring back the hesitance devalbo asked to be rid of.
   - **Why it rides:** it's wording, about process, not dalbo.
   - **Asked:** bring it to `messages.md`'s rule at the next touch of `AGENTS.md`, soon after the landing.

3. **The first write to the shared store after the landing is `dalbo init`, and it hasn't been tried on that store. A question; rides.** H1 ran a real version-1 store, but one made at `9310252`, not the shared one, which has more authors and more history. `init` writes only `dalbo-store.json`, so a wrong judgment is undone by taking the file away, and no fact is at risk.
   - **Asked:** before `dalbo init --store parity` on the shared store, run it once with `DALBO_STORE_DIR` on a copy of it, then `slices` there. And say in the landing's order that `init` comes before any other command, since until then every one is refused.

4. **`version.ts`'s comment on `Judged` says "only `judgedStoreOf` makes one".** `toFillOf` and `madeStoreOf` make one too. **A nit; rides.**

**The sniff test:** nothing silent. The judging and the backup are where a wrong store would hurt, and both are held by type or by test.

**Verdict on `351d8c91fac39a19ccfebf509b876bfd8eab01e1`: approved, with findings; none holds the landing.** No other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
