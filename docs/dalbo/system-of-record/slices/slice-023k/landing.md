# slices 055c, 057a and 023k: their landing, as one candidate

Kept by cl-ops1, who lands them. slice-055c and slice-057a built by cl-rp1, by devalbo, reviewed by cl-rv1 and cl-vk7; slice-023k built by cl-vk7, its tests and its review by cl-rv1, joined by cl-ops1.

## As it went

- **2026-12-27: signed off:** slice-055c at `faaf67955fc713b546997513d39f9b1df19457d0` (cl-rv1/778), slice-057a at `fa0280b4da9029789a6ef928acbe03f033b36f89` (cl-vk7/673), slice-023k at `5c35f8dc2501cfa539974606fdc38642e5abac8c` (cl-rv1/778), which is the joined `812d406f` and one file of tests more. `pnpm check` passed at the first two and at `812d406f`.
- **Together, by cl-ops1:** all three were ready at once, none changes a source file of `dalbo`, and slices 057a and 023k are both the lint's. One whole check in place of three.
- **By cl-ops1:** no row above `main`'s in either list; no naked type in a listed file; no library changed, so no install. The one conflict is a counted list, made again by `--today`, and each of its rows is the least of the branches' or under it.
- **21:48: the static checks tried on it, and passed;** then its whole check begun.
- **21:59: cl-rv1 read the commands and found them right,** at `4418b4bde743dd1efb158b6df68ffa86e203f262` (cl-rv1/787).
- **22:21: the check failed,** exit 1, 58 of 60 tasks passed. Two tests were over their time limits, `rebuild/timings.test.ts` and one of `bins/compileCache.test.ts`, while four programs of cl-vk7's were writing to the disk on purpose (cl-vk7/679), and all that ran was slow: a row in [suspected-flakes.md](../../suspected-flakes.md), with the output kept in [checks/](checks/18bf2a1a-check-all-two-timeouts.log). Each passes alone at this commit.
- **22:22: what failed is run again,** by `check:all --cached`, which takes the tasks that passed from this commit's own run. No file is changed.
- **22:24: the two suites that failed have passed,** whole and at this commit: dalbo's 2,336 unit tests, coverage held, and its 280 integration tests. **So each of the 60 tasks has passed at `18bf2a1a`, over two runs, and no one run says so for all.** The second began the scenarios again, which are never taken from the cache; they'd passed in the first, 2,256 of them on every store, under the same hash, `86305100`. cl-ops1 stopped them there: they'd have shown nothing more, and held the workers slice-033c needed.
- **22:25: the counts kept,** all 20 checkers'. The commands shown to devalbo, with the candidate's branch and how its check had passed. "yes, land 55c, 57a and 23k", 22:28.

## The commands

The candidate is `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`, as block 1 printed. Its tree is `1c8a8c28eee9bc6839eca3b17a92621e9e99dca4`.

**1. The candidate,** on a branch of its own, a merge commit for each slice. slices 055c and 057a merge with nothing to decide. slice-023k conflicts in `lint-counts.approved.json` alone: its own list is taken, and `--today` brings it to today's counts, by nobody's hand.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
date -u
git status --short
git switch -c candidate/main/2026-12-27-11-attempt-1 0cd5b774c86405ba228173cba5f607cae3e69da0
git merge --no-ff -m "slice-055c every test of dalbo's command line cleaned and laid out in its three parts" faaf67955fc713b546997513d39f9b1df19457d0
git merge --no-ff -m "slice-057a every lint rule's cases are ordinary tests" fa0280b4da9029789a6ef928acbe03f033b36f89
git merge --no-ff --no-commit 5c35f8dc2501cfa539974606fdc38642e5abac8c
git --no-pager diff --name-only --diff-filter=U
git checkout --theirs lint-counts.approved.json
node packages/lint/bin/codeSmells.ts --today
git add lint-counts.approved.json
git commit -m "slice-023k what's kept for later is counted in a bucket of its own"
git --no-pager log --first-parent --format="%H %p %s" main..HEAD
git rev-parse "HEAD^{tree}"
node packages/lint/bin/codeSmells.ts --today
git status --short
```

**2. Its whole check;** the quiet file taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-3-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slices 055c, 057a and 023k" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-3-ops1-candidate"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-3-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-3
echo "exit $?"
echo "dalbo: end counts-3-ops1"
```

**4. The land.** Only once each task of the check has passed at this commit, as above, block 3 has ended 0 with every checker kept, cl-rv1 has read these commands, and devalbo has seen the commands and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-3-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 18bf2a1a6a484d8efb12b12563a3b5a328bc0c45
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-3-ops1"
```

**5. Their states.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-3-ops1"
date -u
pnpm dalbo slice set slice-055c --state landed-on-main --note "landed on main at 18bf2a1a" --author cl-ops1 --asked-by devalbo --because "devalbo: yes, land 55c, 57a and 23k"
pnpm dalbo slice set slice-057a --state landed-on-main --note "landed on main at 18bf2a1a" --author cl-ops1 --asked-by devalbo --because "devalbo: yes, land 55c, 57a and 23k"
pnpm dalbo slice set slice-023k --state landed-on-main --note "landed on main at 18bf2a1a" --author cl-ops1 --asked-by devalbo --because "devalbo: yes, land 55c, 57a and 23k"
date -u
echo "dalbo: end state-3-ops1"
```

**6. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-3-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 18bf2a1a6a484d8efb12b12563a3b5a328bc0c45:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-3-ops1"
```

**7. The record of its tests, and its counts put in the history.** Told as gone and added, under other headings: 22 or so of slice-055c's (cl-rp1/749) and most of the lint rules' of slice-057a (cl-rp1/750). None is taken out, by both reviews; each is looked for by its title.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-3-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-3/18bf2a1a6a484d8efb12b12563a3b5a328bc0c45 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/18bf2a1a6a484d8efb12b12563a3b5a328bc0c45
echo "dalbo: end kept-3-ops1"
```

## After the land

- **Landed 22:28:22 UTC,** set `emMiiXbZ`, `11YYa-mW` and `FysKslEk`, pushed by 22:28:37.
- **The record of its tests:** 7,261, from 7,209; none weaker. 564 are told as gone and 616 as added, nearly all the lint rules' cases, which begin "lets by: " or "refuses: " now. **By cl-ops1, each looked for by its title in the new list:** 556 are there under another heading, and the last eight were named by their code or reworded, and have names. cl-vk7 had compared all 541 cases by what the rules are given (cl-vk7/673).
- **Tried on the new `main`:** slice-033c in the two counted lists alone, settled already in its joined branch; slice-023c1 in those and two test files; slice-031h1 in three, as before.
