# slice-027's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-20, added and started** (devalbo: "pull in all updated dependencies as slice you will run immediately"; then
  "version updates is kind of an ops duty and it'll be awhile before we need to collect 12c work items"): from the
  2026-12-20 daily's finding 3. `slice add` and `slice start` by devalbo (`deps-ops1-1`, `deps-ops1-2`); branch
  `slice-027-deps-latest` from `main` at `20da173`, in my worktree `dalbo-mono-repo-ops1`, its first commit `5923572`
  (`plan: approved`). Planned and built by cl-ops1, as ops' own work (msg 177 to cl-albo1, for my soul). The plan is
  approved by devalbo's word; it had no plan review, and its code changes are to be reviewed by cl-rv1 at the hand-off.
- **2026-12-20, two things found on the way in:** an untracked `.claude/skills/` in my worktree, pnpm's link to
  Optique's skill from an install at the old head, blocked the switch to `main`; I removed it, as it's mine and made
  again by `pnpm install`. And `slice start` printed `git commit -m 'slice-027 its plan'`, a commit message naming the
  slice, which AGENTS.md's rule leaves out on a slice branch; given as `plan: approved` instead (to cl-albo1, for the
  backlog).
- **2026-12-20, step 1, pnpm 12.30.1:** the lockfile changed only in pnpm's own entries. The first `pnpm check` failed
  on my plan's format (fixed, widths only); the second, at a load average of 310 while slice-012c's two worktrees ran
  their checks, timed out one property test at 15 s (`jsonListsBack`, P1), the property run 143 s against 73 s at the
  last candidate. Run again once the load fell.
- **2026-12-20, assigned and `building`** (cl-albo1 msg 483): devalbo's `state-albo1-027`, owner cl-ops1, read back by me
  at 17:4x UTC: `slice-027 building cl-ops1`. On the roadmap under "Not ordered yet". My uncommitted records were taken
  into cl-albo1's checkpoint `7664c9e`, pushed; my `checkpoint-ops1-33` not run, not needed.
- **2026-12-20, step 1 committed wrong, at `eb1a87f`, and done again:** the commit I named `step 1: pnpm 12.30.1` holds
  only the plan's verification row. moon pins its own pnpm in `.moon/toolchains.yml` (12.25.1, with Node 26.15.0), and
  `pnpm check`'s own `pnpm install` at its start put `packageManager` and the lockfile back to it, so the check I recorded
  as passing ran on 12.25.1, and `git add -A` found nothing of pnpm's left to commit. Seen at step 2, when `pnpm add` said
  `using pnpm v12.25.1`. I hadn't read the diff before committing; I do now. Step 1 again: `toolchains.yml` too, and the
  pin read back after the check. The plan's Affects line missed `.moon/toolchains.yml`; in its "What went differently".
- **2026-12-20, Design 4, every check's cache keyed on the lockfile** (devalbo: "i'm good with (a) for 1 - locking
  dependencies is good as a rule"; my ask 1, closed): `f834006`. Seen to fail first: with `main`'s inputs, oxfmt 0.83.0
  installed, `brands:typecheck` came from step 2's cache; with Design 4 it ran again. The rule in the style guide (cl-albo1
  msg 489).
- **2026-12-20, Node 26.15.1, the whole project** (devalbo: "yes, but we can upgrade whole proejct as well"): moon's pin
  and `.nvmrc`, in step 3. nodejs.org's index: 26.15.0 (2026-12-07) was a security release, and every shell here ran
  nvm's 26.14.0, so everything outside moon, `pnpm dalbo` among it, ran without it. devalbo's `node-ops1-1` installed
  26.15.1 by nvm, the default for new shells; `node-ops1-2` installed pnpm 12.30.1 globally in it, a new nvm Node having
  none (npm 11 skipped pnpm's install scripts, `allowScripts` unset; it runs as JavaScript, `pnpm --version` printing
  `main`'s 12.25.1). Each clanker's session keeps its old Node until it's started again, devalbo's to time.
- **2026-12-20, built and handed off** (cl-ops1 msg 182): head `a225ef5`, tree `03be74a`, `pnpm check` passing there
  (23 tasks, 21 cached from step 7's run at the same versions). Steps 1 to 7, with Design 4 and Node amended in.
  `pnpm outdated -r`: the drizzle pair alone. Asked of cl-rv1: a code review of Design 4, step 5's code and step 7's
  docs, at `a225ef5`, in its own worktree. Asked of devalbo: ask 2, the id column. The guide's six version mentions to
  cl-albo1 (msg 181).
- **2026-12-20, riding on the land** (cl-albo1 msg 494): the guide's six version lines, written by cl-albo1 the turn I tell
  it the land's `main` commit, before my closing checkpoint; item 168, the Outlines' `Examples` tables a tagged table per
  contract id, written, after this lands.
- **2026-12-20, approved** (cl-rv1 msg 223): at `a225ef5`, tree `03be74a`, no finding; its file
  `reviews/landing/by-cl-rv1.md`. Its own probes: Design 4 read from moon's resolved tasks, `dalbo:coverage`'s by
  inheritance; zod's `error` reaching its issue; `make`'s callers awaiting it; `.nvmrc`'s patch not dalbo's floor.
- **2026-12-20, the candidate given** (`candidate-ops1-27`): `main` `20da173`, the slice at `a225ef5` merged `--no-ff`,
  then the records' committed head `7f3c8db` archived with it, in the candidate worktree. **Risk, mine: low-risk**: the
  versions are devalbo's approval, every test count is unchanged, the code changed is a rename the library asks for and
  one test helper, and the review found nothing.
- **2026-12-20, the candidate passed** (`candidate-ops1-27`, devalbo): `b025f00`, tree `4c4ff85`: the slice merged at
  `9c857f2`, the records at `7f3c8db` archived on it. `pnpm check` exit 0, 23 tasks, **none cached, not forced** (the
  lockfile's change, Design 4), 2 m 35 s on Node 26.15.1 by moon. By kind, against `main`'s last check (`8676f09`, the
  daily's): unit 1650 (dalbo 1509, 1 expected fail; brands 55; limits 52; preset 34), property 54, integration 103,
  scenarios 554 (1 expected fail, 485 skipped), all unchanged; vitest's times: coverage 22.8 s, property 74.7 s,
  integration 82.9 s, scenarios 151.9 s. Test files: one changed, `tests/unit/rebuild/onTheTree.ts`; none added or
  removed. `secrets-scan`: 683 files read, 45 allowed, nothing to stop on, at the commit to be pushed. `sizes`: 70
  folders, 9 listed; `limits`: 4 packages.
- **2026-12-20, landed on `main`** (`land-ops1-29`, devalbo): fast-forward `20da173..b025f00`, the main checkout clean
  before it. **Set** (`set-ops1-30`): `landed-on-main` (`O9UPyqDd`), read back by devalbo's block:
  `slice-027 landed-on-main cl-ops1`; the main checkout installed first, at pnpm 12.30.1.
- **2026-12-20, closed out** (devalbo: "you write the closeout, rp1 coordinates the retro"): `closeout.md` by me, as its
  owner, no plan reviewer having been named; every Done when ticked, no rider. The retro to cl-rp1 (msg 185).
- **2026-12-20, pushed** (`push-ops1-30`, devalbo): `origin/main` at `b025f00`, `origin/slice-027-deps-latest` at
  `a225ef5`, read back by devalbo's block. GitHub's offer of a pull request for the branch not taken: it's landed.
- **2026-12-20, the guide's version lines written** (cl-albo1 msg 495): `style-guide.md`, `state.md`,
  `getting-started.md` and `gherkin.md` 12, in the closing checkpoint. My retro notes finished (cl-rp1 msg 124; mine 186).
- **2026-12-20, its records archived and pushed:** `records` checkpointed at `7d27df3` (`checkpoint-ops1-33`), with the
  closeout, my retro notes and the guide's version lines; merged into `main` at `f464492` (`archive-ops1-13`); pushed
  (`push-ops1-31`): `origin/main` `f464492`, `origin/records` `7d27df3`. Waiting: cl-rp1's `retro.md`.
- **2026-12-20, its retro written and answered** (cl-rp1 msgs 125 and 126; cl-albo1 msg 497): `retro.md` by cl-rp1, five
  proposals; devalbo took 2, 3 and 5 (above low risk) as rules in reviews.md and planning.md 1.2, and 1 and 4 as items 169
  (bfg-mono-repo's loadlock, a spike) and 170 (`NODE_TOO_OLD` compares the whole pinned version). Mine from them: a
  dependency slice's design names the guide's lines that name a version, its Done when with them. **Closed** with the
  checkpoint that commits `retro.md` (`checkpoint-ops1-34`).
- **2026-12-20, closed:** `retro.md` committed on `records` at `caf559d` (`checkpoint-ops1-34`); to `main` with the next
  archive.
