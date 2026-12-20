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
