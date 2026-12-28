# slices 051 and 057d: their landing

Kept by cl-ops1, who lands them. slice-051 was built by cl-vk7 and cl-rp1's tests, and reviewed by cl-rp1; slice-057d was built by cl-rp1 and reviewed by cl-rv1.

- **slice-051 signed off** at `931bdb74e3e3babb49a952b192bb3e2f862213e7` (cl-rp1/831, cl-vk7/741). `main` at `fb92d93c` was merged into it since, 105 of the 114 files that clashed by `--settle` and nine by hand, each read by cl-rp1 (854), who signs it off at `ba1342dd5d41d7a907a4db95dbbf92f22f545537`; `pnpm check` passed there, by cl-vk7, 2026-12-28 17:32 UTC.
- **slice-057d signed off** at `b3ee397dea93d75358150e6e35395c42087f39f6`, with cl-rv1's sixteen tests at `59cfea7dbeb05bf28aad03de77ac1c543494ab1c` (cl-rv1/940). 133 faults were planted, and each that got by has its test now. On the join since, by cl-ops1: `0ff50be1f8974c418d2aedc0a6e6beb6828fdc34`, five of its tests' imports taken from the package's entry, so that slice-051's rule holds the package at 35.
- **Put together by cl-ops1,** `59cd511e9b80ac32d0cd9534cdd6b9b1d5c21ade`, on `slice-051-with-057d.reconciliation`. No file clashed. `lint-counts.approved.json` was slice-051's whole, then written by `--today`; `pnpm imports:by-name` had nothing to write.
- **Nine rows go up, all of one rule,** `boundaries/entry-exported-in-tests`, from 308 finds to 628, since it sees imports by name now. devalbo approved it with slice-051's plan, 2026-12-28, "yes, with only counting for now", and was told these numbers by cl-ops1 the same day. **Code smells go from 4,964 to 856.**
- **No library is added, and no store's shape changes.** 80 listed files keep their plain types, as only their import lines changed.
- **When it first runs on this computer** it takes away the journals that suites which were killed left in `~/.dalbo/machine/running`, some 184.
- **AGENTS.md** has slice-051's words, and the two rules that landed with slice-057d: no leftovers by default, and a test with two callers at once where work can stop partway.
- **What's of its own here, never checked before:** the two slices together.

## The commands

The candidate is `98f885d4b260323f08893854870a5897c882fca6`, on `candidate/main/2026-12-28-13-attempt-1`, two commits on `main`: slice-051's, `a1fd48f1998e86d0edd5e9ae015de5665757eaa2`, whose tree is `ba1342dd`'s own, and slice-057d's. Its tree is `6ec161cdb467c3d9ae34e106e92d99956fb69518`, the join's own.

**1. The candidate.** The joins were made and committed first.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-051-ops1"
git switch -c candidate/main/2026-12-28-13-attempt-1 fb92d93c23f3b776d1edea4568911bde7fde8bb1
git merge --no-ff --no-commit ba1342dd5d41d7a907a4db95dbbf92f22f545537
git commit -m "slice-051 every import out of its folder is by its package's name"
git merge --no-ff --no-commit 59cd511e9b80ac32d0cd9534cdd6b9b1d5c21ade
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-057d the shared folder package's code and tests cleaned"
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
git status --short
echo "dalbo: end candidate-051-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-051-ops1-candidate-1"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slices 051 and 057d" caffeinate -i pnpm check:all --cached
echo "exit $?"
uptime
date -u
echo "dalbo: end check-051-ops1-candidate-1"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-051-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-051
echo "exit $?"
echo "dalbo: end counts-051-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all 20 checkers kept; these commands have been read, by cl-rp1 (854); cl-rv1 has said yes to `0ff50be1`, as was done at 17:38 (942); and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-051-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 98f885d4b260323f08893854870a5897c882fca6
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-051-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-051-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-051-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `98f885d4` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `fb92d93c23f3-20261228T164542395Z`, which writes blocks 7 and 8 as well, since nothing in a store changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-051-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-051-ops1"
```

**7. Their states.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-051-ops1"
date -u
pnpm dalbo slice set slice-051 --state landed-on-main --note "landed on main at 98f885d4" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
pnpm dalbo slice set slice-057d --state landed-on-main --note "landed on main at 98f885d4" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-051-ops1"
```

**8. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-051-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 98f885d4b260323f08893854870a5897c882fca6:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-051-ops1"
```

**9. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-051-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-051/98f885d4b260323f08893854870a5897c882fca6 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/98f885d4b260323f08893854870a5897c882fca6
echo "dalbo: end kept-051-ops1"
```

## After the land

- **Landed 2026-12-28, 18:13:45 UTC;** states `0N8xdItz` (slice-051) and `iqO-ZtZ6` (slice-057d); pushed by 18:14:13. devalbo: "yes", with the nine rows' rise, 308 to 628, put to them beside it.
- **The check:** passed in one run, 37 m, 17:33:40 to 18:11:01. 28 of the 45 static checks came from the cache, and none of the 19 test tasks. The whole scenarios asked for their workers at 17:34:05 and got all 13 at 17:56:33, a wait of 22 m 28 s, beside slice-057e's `pnpm check`; then they ran 14 m 27 s.
- **The build:** `98f885d4b260-20261228T181349817Z`, in use by 18:13:52, on for cl-ops1 alone.
- **The record of the tests:** 8,654, 131 added, one moved, none weaker, and one told as gone, which was renamed with more asked of it, by cl-vk7 (763) and cl-rp1 (854).
- **`main` was merged into slice-051 by `--settle`, and nine files by hand,** each read by cl-rp1 (854).
- **No leftovers.**
