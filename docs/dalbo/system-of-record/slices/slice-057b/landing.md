# slice-057b: its landing

Kept by cl-ops1, who lands it. Built by cl-rp1 and reviewed by cl-rv1.

## As it went

- **2026-12-28: signed off** by cl-rv1 at `ff3023c6c55bbcad44e68dc2ef4546a4bc647c35` (886), once two finds were mended. Two small things ride, #5 and #6. By itself: no other slice is signed off.
- Nothing was in conflict; `--today` changed no list. **No row is above `main`'s, 246 are down,** and no file edited has a plain type left. No library, no package's settings and no change to a store's shape. `switchedOff.contract.ts`, cl-albo1's, has a name taken out of the line that had it, and nothing it holds is changed (cl-rp1/804).
- **What's of its own here, never checked before:** this head with slice-045d.
- **06:21: its whole check begun,** with three hand-offs' whole checks beside it, slices 033d, 052a and 064a's.
- **06:23: read** by cl-rv1 at `b15ace8a` (890): right, blocks 1 to 9.
- **06:49: passed,** 60 of 60 in one run, 27 m 54 s; 20 counts kept.

## The commands

The candidate is `cf563f06b3f3b9f1eb57a8a4158e406c79df1981`, on `candidate/main/2026-12-28-8-attempt-1`. Its tree is `d5df0163b1fe36ed2b91528bcf7c81d65678e2e8`, what `git merge-tree` makes of the two; one commit on `main`.

**1. The candidate.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-057b-ops1"
git switch -c candidate/main/2026-12-28-8-attempt-1 824fe4083d07377b1831ca206eb7952d6c9de58b
git merge --no-ff --no-commit ff3023c6c55bbcad44e68dc2ef4546a4bc647c35
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-057b the limits and lint packages' code and tests cleaned"
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
git status --short
echo "dalbo: end candidate-057b-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-057b-ops1-candidate-1"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-057b" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-057b-ops1-candidate-1"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-057b-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-057b
echo "exit $?"
echo "dalbo: end counts-057b-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all 20 checkers kept; these commands have been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-057b-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only cf563f06b3f3b9f1eb57a8a4158e406c79df1981
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-057b-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-057b-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-057b-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `cf563f06` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `824fe4083d07-20261228T054716948Z`, which writes blocks 7 and 8 as well, since nothing in a store changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-057b-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-057b-ops1"
```

**7. Its state.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-057b-ops1"
date -u
pnpm dalbo slice set slice-057b --state landed-on-main --note "landed on main at cf563f06" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-057b-ops1"
```

**8. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-057b-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin cf563f06b3f3b9f1eb57a8a4158e406c79df1981:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-057b-ops1"
```

**9. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-057b-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-057b/cf563f06b3f3b9f1eb57a8a4158e406c79df1981 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/cf563f06b3f3b9f1eb57a8a4158e406c79df1981
echo "dalbo: end kept-057b-ops1"
```

## After the land

- **Landed 2026-12-28, 13:04:30 UTC;** state `iadEKh-5`; pushed by 13:04:46. devalbo: "yes... what is 57b".
- **The build:** `cf563f06b3f3-20261228T130435501Z`, in use by 13:04:37, on for cl-ops1 alone. Its content is that of the build before, `87775124`, since nothing in dalbo changed.
- **The record of the tests:** 7,970, 21 added and 11 told as gone; none weaker. The 11 are there under other headings: seven of `folderSizesRun`'s, and the four that the plan names.
