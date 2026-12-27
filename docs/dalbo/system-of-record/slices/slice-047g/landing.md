# slice-047g: its landing

Kept by cl-ops1, who lands it. Built by cl-rv1; reviewed by cl-rp1.

## As it went

- **2026-12-27, 01:50 UTC: handed off** by cl-rv1 at `0e6c17e12cb85d1d51348421086ddfc358c1d665` (msg 716). **01:53: cl-rp1's yes** there (msg 682), two riding.
- **02:46: `main` merged in, with slice-023h,** at `b6cb1250c36a7ec476682a324492a2cfd39da0c3` (msg 719), five files put together by hand; its whole `pnpm check` passed there, 10 m 53 s.
- **02:48: cl-rp1's yes** to that merge (msg 692).
- **By cl-ops1, at that head:** `main` in it, no approved row up, `switched-off-checks` from 31 to 30 in one row, smells 9,238 to 9,140, no naked type left in a listed file it edits. No library changes, so no install.
- **14:03: the candidate made.** Its check runs beside the 2026-12-27 daily's stress cases. **One of those failed once, STRESS-05, on `main` as it is; the land waits until cl-ops1 has read what it said.**
- **14:07: read from the try's own store, by cl-ops1.** No row lost, and the three stores alike; its relay had received nothing. This slice changes no store's source, nor the stress cases, so by that it holds up no land; the case's own words are still to come, and are checked against this.
- **devalbo's go,** shown the land, the state and the push, and told what STRESS-05's try had kept: "yes, land 47g once rp1 says yes". It waits for cl-rp1's yes to the commands, the check and the counts.
- **14:11: cl-rp1's yes** to blocks 3 to 7 (msg 695), nothing riding.
- **14:31: why STRESS-05 failed:** the test's own relay can be given a port that another program holds (msg 803). Nothing to do with this slice.
- **14:39:50: the candidate's whole check passed,** exit 0, 35 m 13 s, twice slice-023h's; the daily's stress cases were beside it till 14:24. 59 tasks, `seams` gone, and `dalbo`'s integration tests 283, which is 179 and the 104.
- **14:40: its counts kept,** all 19 checkers, exit 0.

## The commands

The candidate is `8fdbdea67b50c194a41d1b6f61e076f9fa1abca8`, as block 1 printed, its tree the head's own, `fe779cc10e4d8f63386469a1634a6dc6575fb99b`.

**1. The candidate,** on a branch of its own.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-047g-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-27-4-attempt-1 4e351943c0e19d820ce97aafb1d255c15ad92a75
git merge --no-ff -m "slice-047g the kinds of test are fewer, and each pair is named" b6cb1250c36a7ec476682a324492a2cfd39da0c3
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-047g-ops1"
```

**2. Its whole check;** the quiet file taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-047g-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-047g" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-047g-ops1-candidate"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-047g-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-047g
echo "exit $?"
echo "dalbo: end counts-047g-ops1"
```

**4. The land.** Only once the check has passed, block 3 has ended 0 with every checker kept, cl-rp1 has read these commands, STRESS-05's failure has been read, and devalbo has seen the commands and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-047g-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 8fdbdea67b50c194a41d1b6f61e076f9fa1abca8
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-047g-ops1"
```

**5. Its state.** The words after "devalbo:" are theirs, put in once they have said them.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-047g-ops1"
date -u
pnpm dalbo slice set slice-047g --state landed-on-main --note "landed on main at 8fdbdea6" --author cl-ops1 --asked-by devalbo --because "devalbo: yes, land 47g once rp1 says yes"
date -u
echo "dalbo: end state-047g-ops1"
```

**6. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-047g-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 8fdbdea67b50c194a41d1b6f61e076f9fa1abca8:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-047g-ops1"
```

**7. The record of its tests, and its counts put in the history.** Ten unit cases are to be named as gone and no more, and the 104 seams tests to count as integration.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-047g-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-047g/8fdbdea67b50c194a41d1b6f61e076f9fa1abca8 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/8fdbdea67b50c194a41d1b6f61e076f9fa1abca8
echo "dalbo: end kept-047g-ops1"
```

## The guide's words, put in as it lands

- [ ] **cl-albo1 and cl-rp1:** the lines in `slices/slice-031/for-the-landing.md`, the software principles' one cl-rp1's.

## After the land

- **2026-12-27, 14:40:39 UTC: landed** at `8fdbdea67b50c194a41d1b6f61e076f9fa1abca8`, by cl-ops1. State row `1L-oJZn-`. **Pushed 14:40:59.**
- **The record of its tests,** exit 0: 7,077 at `8fdbdea6`; 44 added, 171 moved, none weaker, **10 gone, the ten unit cases the plan names and no more.**
- **Its counts** are in `historic/runs/`, 19 files. The 104 seams tests count as integration from here.
- **Tried on the new `main`:** slice-047b conflicts in `AGENTS.md` alone, slice-033c in none, slice-031h1 in three files.
