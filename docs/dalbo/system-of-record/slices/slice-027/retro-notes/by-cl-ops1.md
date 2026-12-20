# slice-027's retro notes, cl-ops1's

Kept as the slice goes (cl-albo1 msg 487; merging.md 5). Dated lines, oldest first.

- **2026-12-20, step 1 committed without its change.** I committed `eb1a87f` without reading its diff: `pnpm check`'s
  own install had put pnpm back to moon's pin, so the commit held only the plan's row, and the check I recorded ran on
  the old pnpm. A commit's diff is read before it's made, every time; a version's pin is read back after the check.
- **2026-12-20, where a tool's version is decided here.** moon's `.moon/toolchains.yml` pins pnpm and Node for every
  task, over `package.json`; the plan's Affects line and the daily's part 4 both missed it. A dependency plan starts
  from where each version is pinned, all of them, before what's newer.
- **2026-12-20, a check passed from a cache keyed without the dependencies.** Step 2's first check, TypeScript 7.1.2,
  passed in 1.8 s, 19 tasks cached from the run on 7.1.1-rc: moon's task inputs leave out the lockfile and the root
  `package.json`. Seen only because the time was too short. A check's time is read with its verdict; my ask 1 to devalbo.
- **2026-12-20, checks sharing one machine.** Two of my runs failed on timeouts alone, at load 310 and 457, while
  slice-012c's two worktrees ran theirs; waiting for a quiet load costs minutes a step. Three worktrees' full checks at
  once on one machine are more than its tests' timeouts allow.
- **2026-12-20, no plan reviewer.** slice-027 was planned and built by me, at devalbo's word, so no plan reviewer is
  named to gather these at its closeout (msg 487): cl-rp1, unless devalbo says otherwise, asked at the land.

## Finished, 2026-12-20, at cl-rp1's ask (msg 124)

From where I stood: planner, builder, scribe and owner, at devalbo's word.

- **Went well:** it went from the daily's finding to `main` the same afternoon, with every check run on the new versions
  and each step's proof in the plan's record. Two things nobody asked for turned up and were taken in because devalbo
  was there to say yes: Design 4, the cache, and Node for the whole project, with its security gap in every shell. The
  review found nothing, and its probes covered what mine didn't (moon's resolved tasks, zod's issue text).
- **Didn't:** step 1's commit, made without reading its diff, held only a plan row, and its check had run on the old
  pnpm; the first step-2 check was a cache's answer, seen only because 1.8 s was too short. Both are the same miss: I
  trusted a pass without asking what it ran on. Checks shared one machine with slice-012c's two worktrees: two runs
  failed on timeouts, and every step waited for the load.
- **Do differently:**
  1. **A dependency slice starts by listing where each version is pinned** (`package.json`, moon's toolchain, `.nvmrc`,
     the shells' nvm), and the daily's part 4 reads them all (done: `run-parts.py`).
  2. **A pass is read with what it ran on:** the time, the cached count, the version read back. A check much faster than
     its last, or with tasks cached across a dependency's change, isn't counted.
  3. **A commit's diff is read before it's made,** every time, as the guide says of the formatter's.
  4. **Full checks are taken in turns on one machine,** or their timeouts given room; a proposal for devalbo, as three
     worktrees' checks at once outrun the tests' timeouts.

Done.
