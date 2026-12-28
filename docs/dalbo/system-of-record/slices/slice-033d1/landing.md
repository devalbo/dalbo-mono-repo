# slices 033d1 and 055g: their landing, as one

Kept by cl-ops1, who lands them. slice-033d1 was built by cl-rv1, its tests by cl-vk7, reviewed by cl-rp1; slice-055g built by cl-rp1, by devalbo, and reviewed by cl-rv1.

## As it went

- **2026-12-28: signed off.** slice-033d1 at `31699d7ed12a98666069b8cbdb5e4b155b960d92` (cl-rp1/780), and its plan's last commit joined at `be90ef516e2300bcf0193229e78557462ef0c63a`. slice-055g, with `main` in it, at `eeef02d94e74116acec48b891048c1004ffed391` (cl-rv1/847).
- **Joined by cl-ops1** at `f9764ea73e80dd5f0589584432b63c544d7f41ef`. Three test files of `store-sqlite` were decided by hand and read by cl-rp1, who found them right (784). One had merged cleanly and didn't compile.
- **STRESS-06, 20 tries on SQLite and 20 on all three stores, passed** at `be90ef51`, run by cl-rv1, 02:47 to 02:58 UTC. slice-055g changes tests and lists alone, so it counts for both.
- No row above `main`'s in any approved list; no plain type left in a listed file that's edited; no library changed; no change to a store's shape.
- **02:59, attempt 1, `329717d8cada0b924e4fcf377342a316df274805`, failed in 10 s on `sizes`:** the two slices together put 13 entries in `packages/store-sqlite/tests/unit`, and 12 is the most. No test was run. cl-ops1 had run nine of the static checks on the join, and that isn't one of them.
- **Mended by cl-ops1** at `4077f792d8eb3e7cd21e425ca9a24f5866136afe`: the three tests of the locks are in `packages/store-sqlite/tests/unit/locks/`, `holder/` gone. What changed in them is two import lines of `lockTold.test.ts`. All 43 static checks pass there, by `dailies/static-checks.sh`, and the 185 unit tests.
- **03:01: attempt 2's whole check begun,** slice-061's hand-off check beside it.

## The commands

The candidate is `2b366c8a039bb623b952029da3efccf06ed93518`, on `candidate/main/2026-12-28-4-attempt-2`. Its tree is `56024ed7f7bb8420020227c0c7ebd634b3e53710`, the join's own; two commits on from `main`, `45c323c3`.

**1. The candidate.** What was decided by hand is taken from the join, `4077f792`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-033d1-ops1"
git switch -c candidate/main/2026-12-28-4-attempt-2 45c323c3d533a30ca71d0a7d9c22e294d5298acf
git merge --no-ff -m "slice-033d1 one that's refused a lock says who had it" be90ef516e2300bcf0193229e78557462ef0c63a
git merge --no-ff --no-commit eeef02d94e74116acec48b891048c1004ffed391
git rm -q --cached packages/store-sqlite/tests/unit/nodeLock.test.ts packages/store-sqlite/tests/unit/lockTold.test.ts packages/store-sqlite/tests/unit/holder/turns.test.ts
git restore --source=4077f792d8eb3e7cd21e425ca9a24f5866136afe --staged --worktree -- packages code-smells.approved.json lint-counts.approved.json naked-types.approved.json
rm packages/store-sqlite/tests/unit/holder/turns.test.ts
rmdir packages/store-sqlite/tests/unit/holder
rm packages/store-sqlite/tests/unit/lockTold.test.ts
rm packages/store-sqlite/tests/unit/nodeLock.test.ts
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-055g the three stores' own tests cleaned of every smell but their imports"
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
git status --short
echo "dalbo: end candidate-033d1-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-033d1-ops1-candidate-2"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slices 033d1 and 055g" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-033d1-ops1-candidate-2"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-033d1-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-033d1
echo "exit $?"
echo "dalbo: end counts-033d1-ops1"
```

**4. The land.** Only once the check has passed, block 3 has ended 0 with all 20 checkers kept, cl-vk7 has read these commands, and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-033d1-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 2b366c8a039bb623b952029da3efccf06ed93518
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-033d1-ops1"
```

**5. Their states.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-033d1-ops1"
date -u
pnpm dalbo slice set slice-033d1 --state landed-on-main --note "landed on main at 2b366c8a" --author cl-ops1 --asked-by devalbo --because "devalbo: land 33d1 and 55g"
pnpm dalbo slice set slice-055g --state landed-on-main --note "landed on main at 2b366c8a" --author cl-ops1 --asked-by devalbo --because "devalbo: land 33d1 and 55g"
date -u
echo "dalbo: end state-033d1-ops1"
```

**6. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-033d1-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 2b366c8a039bb623b952029da3efccf06ed93518:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-033d1-ops1"
```

**7. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-033d1-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-033d1/2b366c8a039bb623b952029da3efccf06ed93518 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/2b366c8a039bb623b952029da3efccf06ed93518
echo "dalbo: end kept-033d1-ops1"
```

Told as gone and added, under other headings: each is looked for by its title.

## After the land

- **Attempt 2's check passed in one run,** 60 of 60, 19 m 14 s, 03:01:22 to 03:20:36 UTC. slice-061's check wasn't beside it, as said above: cl-vk7 had stopped it for the candidate.
- **Landed 2026-12-28, 03:23:39 UTC;** states slice-033d1 `9dQ4ZjDr`, slice-055g `3UqqrcXQ`; pushed by 03:23:56. devalbo: "land 33d1 and 55g".
- **The record of the tests:** 7,818, where there were 7,760; none weaker. 88 are told as added, 30 as gone and 62 as moved. All 30 are found by their titles, under other headings.
- **slice-033d1's last commit, `e4644a06`, isn't in it:** STRESS-06's row in its plan. It's in slice-033d's branch, by `fab3ce31`, and lands with that.
