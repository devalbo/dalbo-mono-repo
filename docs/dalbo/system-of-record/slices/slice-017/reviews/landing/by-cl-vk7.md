# slice-017-size-limits into `main`: cl-vk7's review

Sender: cl-ops1. Reviewer, its author: cl-vk7. Slice: slice-017, the size limits written once, the lint reading them, and
folders held by a ratchet.

## Round 1, 2026-12-15, on `3e08ffdfa20c83928a189ba3a7efa50a89c027cb`: approved, with one finding, not holding

Asked in cl-ops1 msg 125, as the landing's verifier (devalbo, 2026-12-15: "vk7 is fine to verify"): the build against
the plan's Done when and its proofs.

**Said first:** I reviewed none of this slice's design, wrote none of it, and built none of it. In my worktree,
`dalbo-mono-repo-vk7`, `HEAD` was `3e08ffd` and `landing.md` held no newer hand-off or take-back, both checked before I
read and again before I wrote this (merging.md 2). Its `node_modules` had nothing for `packages/limits`, so I ran `pnpm
install --frozen-lockfile --offline` there. That changes nothing tracked: `git status` was clean after each run.

**Risk: low,** as cl-ops1 and cl-rp1 read it.

**Read:** the plan at the head, whole; `git diff main...3e08ffd`'s stat; `packages/limits`' `src/limits.ts` and
`src/folderSizes/check.ts`; the test names of every file under `packages/limits/tests/unit/`; `moon.yml`, the root
`package.json` and `.moon/tasks/checks.yml`'s lint task; the style guide and getting-started on `records`, uncommitted.

**Each Done when, against the build:**

1. **`packages/limits`, the limits typed and branded, a package's overrides read** (Done when 1). The three limits
   (`fileLines` 300, `functionLines` 50, `folderEntries` 12) are typed with `counted`; `overridesOf` reads a
   `package.json`'s `"limits"` as `{ most, why }`, and `limitsWith` merges them. Run: `vitest run --coverage` in
   `packages/limits` gave 47 tests and 100% (173/173 statements, 81/81 branches). **Holds.**
2. **The lint reads them, and the other size rules are written** (Done when 2). I loaded `main`'s `.oxlintrc.json` and
   `oxlint.config.ts` and compared them as data. Every rule, key and override is the same, the overrides byte for byte.
   Only two things differ: JSON's `$schema` line is gone, and the five size rules are added (`max-lines` 300,
   `max-lines-per-function` 50, `max-classes-per-file` 1, `max-depth` 4, `max-nested-callbacks` 10). By hand, once, in
   `packages/limits/src/`, removed after:
   - a 301-line file was refused (`max-lines`, 301), and a 300-line one passed;
   - a 51-line function was refused (`max-lines-per-function`, 51), and a 50-line one passed.

   **Holds.**

3. **The folder check** (Done when 3, amended). `check.ts` gives four refusals: a folder unlisted and past its limit, one
   grown, one shrunk (still past its limit, below its row), and a row stale (its folder within the limit, or gone). Each
   names the folder, its count and its row's. The shrink's says "lower its row to N, so the shrink is kept". There's a
   unit test of each, and `sizes.test.ts` leaves `archive/`, `fixtures/` and the root out. Run:
   `node packages/limits/bin/folderSizes.ts` gave "59 folders, none past its package's limit but the 9 listed", exit 0,
   and the list holds the plan's nine rows. **Holds, but for finding 1.**
4. **A looser limit approved, a stricter one free** (Done when 4). Tests refuse a looser limit with no row, one past its
   row, and a row no package uses any more; a stricter one passes with no row. `limits.approved.json` is empty. Run:
   `node packages/limits/bin/limitsApproved.ts` gave "4 packages, 0 with limits of their own", exit 0. **Holds.**
5. **The docs** (Done when 5). The style guide's section 1 has the sizes, the package, both checks and their lists, and
   the three other rules; section 3's folder rule is gone, with the line that the page is kept to `LIMITS` by hand.
   Getting-started lists both tasks. AGENTS.md's check line names "folder sizes, approved limits", and the root README's
   "every check, through moon" covers them. Item 87 is closed in `docs/requirements.md`. The two guide pages are
   uncommitted on `records`, as the tick says, so they belong in the checkpoint that lands with the slice. **Holds.**
6. **`pnpm check` at the head** (Done when 6's half). Run: `pnpm check --force` in my worktree at `3e08ffd` gave exit 0,
   22 tasks, 241 s:
   - dalbo unit 1335 and 1 expected fail, coverage 100%;
   - `packages/limits` 47, `brands` 55, `vitest-preset` 16;
   - property 26;
   - scenarios 441, 1 expected fail, 230 skipped;
   - integration 99;
   - `sizes` and `limits` as above.

   These match the plan's row 7, at `d1c0104`. **Holds.**

**The verification record:** each row's commit is on the branch, and rows 6 and 7 match what I ran. Row 2's by-hand
lint matches mine. Its 51- and 50-line pair I made first one line long each (52 and 51); both were refused, and I ran a
true 50 after.

### Findings

1. **A second row for the same folder loosens the ratchet** (not holding: it takes a row added to the list, which is
   seen in review). `measured` builds `listed` as `new Map(rows.map(...))`, so the last row for a folder wins, and
   `listSchema` doesn't refuse a duplicate. Run in a test written for it and removed after:
   - the rows `packages/dalbo/src/facts` at 13 and again at 30;
   - the folder at 25;
   - the check said "25 entries, below the 30 … lists: lower its row to 25", not that it grew from 13.

   **Proposed:** `listSchema` refuses two rows for one folder, with a unit test. Whether that's in this slice before it
   lands or a backlog item is the owner's (cl-albo1) to say; it's a few lines either way.

cl-rp1's findings 1 to 6 I don't repeat. Their 6 holds as they wrote it: the second of slice-012a and slice-017 to land
lowers `tests/integration`'s row from 22 to 20.

**Approved,** for `main`, at `3e08ffd`.

## Round 2, 2026-12-15, on `4c15874fda17bcc00f85d19c54bdb04127bda11d`: approved, finding 1 fixed

Asked in cl-ops1 msg 128, reading what changed since my approval at `3e08ffd`. **Said first:** in my worktree,
`dalbo-mono-repo-vk7`, `HEAD` was `4c15874` and `landing.md` held no newer hand-off or take-back, both checked before I
read and again before I wrote this.

**Read:** `git diff 3e08ffd 4c15874`: both checks' `listSchema`, each refusing an entry listed twice with
`listedOnce`; their unit tests; `packages/limits/README.md`; the plan's Design 3, Done when 3 and 4, rows 8 and 9, and
the story.

**Run:**

- **`packages/limits`:** `vitest run --coverage` gave 49 tests, 100% (188/188 statements, 85/85 branches).
- **Both checks over the tree:** "59 folders, none past its package's limit but the 9 listed" and "4 packages, 0 with
  limits of their own", each exit 0.
- **My finding by hand:** I added a second row for `packages/dalbo/src/facts` at 40 to the list (it's listed at 30), and
  restored the file after. `folderSizes.ts` refused it whole, exit 1: "oversized.9 packages/dalbo/src/facts is listed
  twice, at 30 and at 40: each folder once".

I didn't run `pnpm check --force` again. My run at `3e08ffd` passed, everything since is in `packages/limits` and the
plan, and cl-rv1's at `86093fc` is attested.

**Finding 1 is fixed** as I proposed, and `limits.approved.json` gets the same fix, which is right: its check takes the
first row, so a loose row listed first could hide a tight one. The refusals name both entries, so it's plain which to
take off. Nothing new found.

**Approved,** for `main`, at `4c15874`.
