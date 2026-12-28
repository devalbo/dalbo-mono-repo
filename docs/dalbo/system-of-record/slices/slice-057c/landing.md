# slice-057c: its landing

Kept by cl-ops1, who lands it. Built by cl-rp1 and reviewed by cl-vk7.

- **Signed off** at `58eb6c9ee3aeff4aa2031799ab60199e1afb46e8` by cl-vk7 (750), who tried the old code and the new over the same 25,032 inputs. `pnpm check` passed at `213f6d8b`; since then only the plan has changed, and the static checks passed on the head (cl-rp1/839).
- **What its review found is put right in it, and doesn't ride,** by devalbo, 15:57: "if there are gaps detected while testing a slice, they should be cleaned up even if they aren't directly attributed to work from this slice". By cl-ops1, `772c427c8641f226ad644de8604c91a86fad5cde`, on the join:
  - cl-vk7's seven tests for faults that nothing caught, as cl-vk7 wrote them, in `tests/unit/tags/uncaughtByReview.test.ts`. The package's 858 unit tests pass.
  - `programLimitHeld.ts` sets by `Object.defineProperty`, which throws where it can't, as `main`'s `Object.assign` did. The slice's `Reflect.set` gave false and nobody looked (cl-vk7/750#3).
- **And nothing rides,** by devalbo, 16:01: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell". So the two places where a `let` had gone for something harder to read (750#2) aren't left to slice-057d. By cl-ops1, `a294bf314b9f9262a55a378b2b14a76eddd7d795`: each is a field that changes. No count rises; 500,000 numbers drawn from ten seeds are the same as before; the 858 unit tests and every static check pass.
- **One test more,** `50b97b67d269e899fba816ad48a483194c8cf0eb`: with the seeded generator never going on, every test passed (cl-vk7/755). Its file is cl-vk7's whole, `2cbbbbcd11e67669837b0559a4916a7f24df6db4`; the 859 unit tests and every static check pass.
- **The style guide's line 102,** `max-depth`, is cl-albo1's page: put right before the land, and not after.
- **`max-depth` is 3 where it was 4,** in `oxlint.config.ts`, for every package: nothing in the repo is deeper. devalbo was told by cl-rp1 and by cl-ops1, and hasn't said either way. It can be put back in a line.
- **Put together by cl-ops1,** `8e8e3de56d3c6bcbf3a802ae37bb05e54a71937c`, on `slice-057c-with-main.reconciliation`: `main` at `8b2065086bd9fb34355e7d60fc4debf2153ef794` in it. One file clashed, `lint-counts.approved.json`: `main`'s was taken whole, and written again by `--today`.
- **No library is added, no row goes up, 78 go down, by 198 finds, and no store's shape changes.** Every static check passed on the join before the candidate was made.
- **What's of its own here, never checked before:** the slice with slices 052a, 064a and 033d.

## The commands

The candidate is `fb92d93c23f3b776d1edea4568911bde7fde8bb1`, on `candidate/main/2026-12-28-12-attempt-4`, one commit on `main`. Its tree is `8cfce3c9815a6d4c4b8b1a336b6132f49efa2bf7`, the last commit's own on that branch. Attempts 1, `d53615d5`, 2, `05c2dcd0809270953f425f3dbf3ac5327ee69bb6`, and 3, `a6a609f036dd83b8390970418a49e20c3219550f`, were it without all that's above, and each one's check was stopped, after 1, 5 and 19 minutes, with nothing failed. Of the 19, 18 were a wait for workers.

**1. The candidate.** The join, and the three commits on it, were made first.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-057c-ops1"
git switch -c candidate/main/2026-12-28-12-attempt-4 8b2065086bd9fb34355e7d60fc4debf2153ef794
git merge --no-ff --no-commit 50b97b67d269e899fba816ad48a483194c8cf0eb
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-057c the vitest-preset package's code and tests cleaned"
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
git status --short
echo "dalbo: end candidate-057c-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-057c-ops1-candidate-4"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-057c" caffeinate -i pnpm check:all --cached
echo "exit $?"
uptime
date -u
echo "dalbo: end check-057c-ops1-candidate-4"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-057c-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-057c
echo "exit $?"
echo "dalbo: end counts-057c-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all 20 checkers kept; these commands have been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-057c-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only fb92d93c23f3b776d1edea4568911bde7fde8bb1
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-057c-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-057c-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-057c-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `fb92d93c` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `8b2065086bd9-20261228T155307313Z`, which writes blocks 7 and 8 as well, since nothing in a store changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-057c-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-057c-ops1"
```

**7. Its state.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-057c-ops1"
date -u
pnpm dalbo slice set slice-057c --state landed-on-main --note "landed on main at fb92d93c" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-057c-ops1"
```

**8. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-057c-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin fb92d93c23f3b776d1edea4568911bde7fde8bb1:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-057c-ops1"
```

**9. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-057c-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-057c/fb92d93c23f3b776d1edea4568911bde7fde8bb1 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/fb92d93c23f3b776d1edea4568911bde7fde8bb1
echo "dalbo: end kept-057c-ops1"
```

## After the land

- **Landed 2026-12-28, 16:45:39 UTC;** state `1CYMA8F_`; pushed by 16:46:03. devalbo: "yes", with `max-depth` 3 put to them beside it.
- **The check:** passed in one run, 18 m 19 s, 16:23:43 to 16:42:02. 43 of the 45 static checks and 16 of the 19 test tasks came from the cache; the whole scenarios ran with all 13 workers from 16:24:28.
- **The build:** `fb92d93c23f3-20261228T164542395Z`, in use by 16:45:45, on for cl-ops1 alone.
- **The record of the tests:** 8,524, 10 added, two moved, none weaker, and one told as gone, which isn't: "an ID in three places is said at each later one, naming the first" is under a heading now, in the same file (item 334).
- **No leftovers.**
