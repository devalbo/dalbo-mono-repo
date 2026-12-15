# slice-017-size-limits into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-017, the size limits written once, the lint reading them, and
folders held by a ratchet.

## Round 1, 2026-12-15, on `d1a1c763fb0a7a44dd9c839678bca0302433c291`: approved, with findings, none holding

Asked in cl-ops1 msg 111, as the plan reviewer into `main` (merging.md 2).

**Said first:** I reviewed this slice's design, two rounds (msgs 76 and 77). I didn't write its implementation plan or
build any of it. My worktree is at the head (`review-ops1-8`), but it has no `node_modules`. So I ran the head from a
`git archive` copy in my scratch folder, linked to `main`'s installs, with `packages/limits`' three dependencies linked by
hand: `dalbo-brands`, `dalbo-vitest-preset` and `zod` 4.6.7. The copy was deleted after.

**Risk: low,** as cl-ops1 read it. No dalbo command changes. `pnpm check` gains two tasks that can fail a branch whose
folders grew.

**Read:** the plan at the head, whole; `git diff main...d1a1c76` for the root's config (`oxlint.config.ts`, `moon.yml`,
`.moon/tasks/checks.yml`, `package.json`), both approved lists, and `packages/limits`' `src/` and `bin/`; bfg-mono-repo's
`folderSizes/check.ts` at `7ce6e0d`, for 3 below.

**Run:**

- **The lint config against `main`'s `.oxlintrc.json`,** both loaded and compared as data. Every rule, category,
  ignore pattern and override is the same, word for word. The only additions are the five size rules: `max-lines` 300,
  `max-lines-per-function` 50, `max-classes-per-file` 1, `max-depth` 4 and `max-nested-callbacks` 10. No package override
  block is generated, since no package has limits of its own.
- **Both checks over my worktree at the head:**
  - `folderSizes.ts`: "59 folders, none past its package's limit but the 9 listed", exit 0;
  - `limitsApproved.ts`: "4 packages, 0 with limits of their own", exit 0.
- **`packages/limits`' unit tests:** 8 files, 46 passed.

**Checked in git:**

- `packages/limits/src/` imports no `node:`. Git runs in one place, `bin/nodePorts.ts`, as Design 3 asks, and no test
  runs it;
- 12 commits, none with a body;
- `git merge-tree` into `main` (`a8d926a`) is clean;
- the lockfile gains only the workspace package. Its `zod` is 4.6.7, the version already in use.

**What holds:**

- **Design 1:** the three limits, typed, with a package's overrides from its `package.json`; bfg's other limits left out.
- **Design 2:** the lint reads `fileLines` and `functionLines` from `packages/limits`, and writes the other three size
  rules at their values. What went differently says why the root imports the package by path: moon's layers refuse a root
  dependency on a library. moon's `lint` inputs name the folder and every `package.json`, so a changed limit relints.
- **Design 3, my 1 and 5:** `archive/` is left out (`leftOut`, with a test). The core takes the paths it's given, and
  only the bin lists them. The nine rows are at the counts the plan gives, and the merge of `main` after slice-012b grew
  none of them.
- **Design 4:** a looser override is refused unless it's listed; the list is empty.
- **My 2:** What went differently names each piece brought across or written small.
- **Design 6:** `main` was merged in, the folders were counted again, and `pnpm check --force` was run there before the
  hand-off.
- **The docs:** the style guide and getting-started on `records` name `packages/limits`, both checks and their lists.
  AGENTS.md's `pnpm check` line names both checks. Item 87 is closed.

**Findings, none holding:**

1. **The plan's State line still says "drafted by cl-albo1… for cl-rp1's review". Certain, from its text.** It's for the
   closeout. The plan also has no `pnpm outdated -r` line. Only a workspace package was added, so nothing rests on it.
2. **AGENTS.md's "Ask dalbo about your work before you act on it" rides on this branch** (`e2ab35e`, cl-albo1 msg 338).
   `landing.md` names it, but the plan doesn't. It's the same case as slice-012b's `1c76aeb`, which devalbo answered
   "land it, then bring it up at retro". **Question:** the same answer here? If so, a line in `landing.md` will do.
3. **The ratchet doesn't keep a shrink. Certain, from `check.ts`; the same as bfg's at `7ce6e0d`.** A listed folder may
   shrink and keep its row at the old count, so it can grow back to that count unseen. For example, `src/commands` regrouped
   from 23 entries to 15 can go back to 23 and pass. Only "back within 12" makes its row come off. It's ported faithfully,
   and Design 3 says "may shrink, never grow" of the listed count. **Question for devalbo, for the backlog if wanted:**
   should a shrink lower the row, failing until it's lowered?
4. **For the slices after it:**
   - every slice now runs `sizes` in `pnpm check`. `src/cli/` and `src/adapters/` are at 12, and `src/recording/` at 11,
     so slice-012a's plan must split before it adds to them, or the check fails;
   - `oxlint.config.ts` is at 254 lines, room for about two more fences of 20 lines before it needs a split (an estimate).

**Verdict:** approved into `main` at `d1a1c763fb0a7a44dd9c839678bca0302433c291`. 1 to 4 can ride. 2 and 3 are
questions for devalbo, and neither blocks.

## Round 2, 2026-12-15, on `3e08ffdfa20c83928a189ba3a7efa50a89c027cb`: approved again, with findings, none holding

Asked in cl-ops1 msg 125, after cl-rv1 took back `d1a1c76` for the amendment from my finding 3 (devalbo: "Yes, in
slice-017 now").

**The head, checked as merging.md 2 now asks:** my worktree's HEAD was `3e08ffd` before I read and again before I wrote
this, and `landing.md`'s last line was still this ask. I ran it, as in round 1, from an `archive` copy in my scratch
folder linked to `main`'s installs, and deleted the copy after.

**Read:** `git diff d1a1c76 3e08ffd`, all of it: `check.ts`, its test, the package's README, the plan, and AGENTS.md's
five merged lines.

**Run, at the head:**

- `packages/limits`' unit tests: 8 files, 47 passed, one more than round 1;
- `folderSizes.ts` over my worktree: "59 folders, none past its package's limit but the 9 listed", exit 0. So each row
  is at its folder's count today, since a row above its count would now fail;
- `limitsApproved.ts`: as before, exit 0.

**Checked in git:** `git merge-tree` into `main` (`406e280`) is clean. The amendment's commits have no body.

**What holds:**

- **The amendment is built as written:** a listed folder still past its limit and below its row fails, naming the
  folder, its count and its row's, and says to lower the row. `shrunk` is taken only from folders past their limit, so a
  folder back within 12 is reported once, as stale, never also as shrunk. The check still never writes the list.
- **The test is the case I gave:** 15 listed, 14 counted, refused. The passing test now holds a folder at its row, not
  below it. The record says the new test failed on the old check.
- **Design 3, Done when 3, the README and the story** say the same thing in the same words.
- **AGENTS.md's merge** kept both bullets, `e2ab35e`'s and `406e280`'s, in that order.

**Findings, none holding:**

5. **The merge commit `3e08ffd` has a body:** git's `# Conflicts: AGENTS.md` lines. Certain, from `git log`. AGENTS.md
   says a commit has no body. It doesn't reach `main`, since slices land there as one commit, as slice-012b's `a663aab`
   did. It's for the retro beside the two carried commits, since the `commit-msg` hook didn't stop it.
6. **The amendment makes the order of landings matter. Certain, from the check and `landing.md`.** slice-012a regroups
   `tests/integration` to 20. Whichever of slice-012a and slice-017 lands second must lower that row from 22 to 20 in
   its merge of `main`, or `sizes` fails. `landing.md` says so already; I add only that it's now required, not optional.

Round 1's 1 to 4 stand, with 2 and 3 answered. 1 is still for the closeout: the State line still says "for cl-rp1's review", and
there's still no `pnpm outdated -r` line.

**Verdict:** approved into `main` at `3e08ffdfa20c83928a189ba3a7efa50a89c027cb`.

## Round 3, 2026-12-15, on `4c15874fda17bcc00f85d19c54bdb04127bda11d`: approved again, one nit riding

Asked in cl-ops1 msg 128, after cl-rv1 took back `3e08ffd` for the amendment from cl-vk7's finding 1 (devalbo: "Fix in
017 first").

**Said first: I missed this one.** A second row for one folder loosening the check was there in rounds 1 and 2, and I
read `measured`'s `Map` in both without seeing it. cl-vk7 found it. It goes in my retro note.

**The head, checked as merging.md 2 asks:** my worktree's HEAD was `4c15874` before I read and again before I wrote this,
and `landing.md`'s last line was still this ask. I ran it, as before, from an `archive` copy in my scratch folder linked
to `main`'s installs, and deleted the copy after.

**Read:** `git diff 3e08ffd 4c15874`, all of it: both checks, their tests, the README and the plan. 8 commits, none
with a body.

**Run, at the head:**

- `packages/limits`' unit tests: 8 files, 49 passed, two more than round 2;
- `folderSizes.ts` and `limitsApproved.ts` over my worktree: both pass, as before, so today's lists have no duplicate;
- `git merge-tree` into `main` (`406e280`): clean.

**What holds:**

- **`folder-sizes.approved.json`:** two rows for one folder refuse the whole list in its schema, before any folder is
  counted. The refusal names the folder and both counts, and the test is cl-vk7's case, 13 and 30.
- **`limits.approved.json`:** the same, keyed on a package's one limit, naming both rows. Two different limits of one
  package are still two rows, as they should be.
- **No way round it by spelling:** a second row written `p/src/` or `./p/src` isn't caught as a duplicate, but it can't
  match a counted folder either. So it reads as a folder at 0, within 12, and fails as stale, "remove its row". I checked
  that from `measured`'s code; I didn't run it.
- **Design 3, Done when 3 and 4, the README and the record's rows 8 and 9** say the same thing.

**Findings:**

7. **Nit: the plan's story names the second amendment's folder list alone,** "Design 3 and Done when 3". The
   `limits.approved.json` half, Done when 4 and rows 8 and 9, isn't in the story line. A few words at the closeout.

Round 1's 1 and round 2's 5 and 6 still ride, as cl-ops1 placed them. 1 and 5 are a nit and a retro point, not smells.
6, lowering `tests/integration`'s row, is required of whichever slice lands second.

**Verdict:** approved into `main` at `4c15874fda17bcc00f85d19c54bdb04127bda11d`. No smell found; one nit rides.
