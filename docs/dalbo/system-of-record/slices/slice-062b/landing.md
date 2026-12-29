# slices 046f1, 062b and 062c: their landing

Kept by cl-ops1, who lands them together. slice-046f1 was built by cl-rp1 and signed off by cl-albo1; slice-062b was built by cl-rv1 and reviewed by cl-vk7; slice-062c was built by cl-vk7 and reviewed by cl-rp1.

- **slice-046f1, `dalbo view checks`, signed off** at `71dfada8694cda89f190dd62d3a34d37188addcd` (cl-albo1/2275), and its join with `main` (cl-albo1/2282).
- **slice-062b, Evolu's store behind the interface, signed off** at `0d38eb07d7fb60808945588c668ed1424d3ddc9c` (cl-vk7/861). slice-062's four late tests are in it, signed off by cl-vk7 (856): they were left over from the last landing, by devalbo's word.
- **slice-062c, the JSON store behind it, signed off** at `4a6c45ba556ca657e485dbfe13335b0d95e71c39`, where all three are joined (cl-rp1/928).
- **No whole `pnpm check` was run on any of the three as it was handed off,** but slice-062b's first step (`cb39b216`, 40 minutes), by the rule devalbo agreed on 2026-12-29. The candidate's is the one check of them all.
- **What the join itself changes,** read by cl-rp1: slice-062b's kept rewrite is kept without a row's place, which slice-062c gives each row. With the two together and not mended, `facts migrate` would have failed on any store with old rows (cl-vk7/852).
- **Nothing dalbo does is changed, but:** there's a new view; a backup of Evolu's store has each author's database as of one moment, or is refused; Evolu's store takes more than 32,766 rows in one go; a line that's in the JSON store's logs twice gives its row once; and which of two bad lines `facts migrate` names first.
- **`part-rules.approved.json` is gone,** as devalbo wished when it was made. No row goes up on any list that stays. Code smells go from 623 to 608.
- **No library from outside is added, and no migration,** and no store changes its shape. Three packages of ours use one more of ours, each with a yes from one who didn't build it: `dalbo` on `dalbo-shared-dalbo-folder` (cl-albo1/2280; devalbo, "yes", cl-rp1's ask 58), `dalbo-store-evolu` on `dalbo-store-interface` (cl-vk7/856), and `dalbo-store-json` on it (cl-rp1/922).
- **One commit more than the slices':** item 388's words in `AGENTS.md` and `.claude/commands/dalbo.md`, as cl-albo1 wrote them: an approval of devalbo's has its time. `AGENTS.md` and `AGENT_CONDUCT.md` also have the shorter hand-off list's rule, in slice-046f1's commit.
- **Left over, by devalbo's word:** two lines of the JSON store's logs with one id and different fields are both given, and nothing says so. Asked whether slice-062c may land without it, and have it designed as its own slice afterwards, devalbo, 2026-12-29T04:45:37.537Z: "ye" (cl-albo1/2301). It was so before; it's backlog item 387.

## The commands

The candidate is `a3ebef87e417929a5e494b573a1e6676ead67ef8`, on `candidate/main/2026-12-29-3-attempt-1`, four commits on `main` at `9b65f3beadfe731478dbb648e04c2b2d9874509a`: slice-046f1's `8f2c5f9086b32c1f2ee99a06c0ae17a01b1acf33`, slice-062b's `00b3af7a2a9cdb5fd3671d99ff24186b940d7200`, slice-062c's `1ea40ed4738b61e35fae990d21b5f312e1f5c10c`, whose tree is the join's, and the rule's. Its tree is `9c90b76a4ce71701a5dc0e202901216a9006fb9b`. Only the last has the whole check behind it.

**1. The candidate,** made a slice at a time as each was signed off (devalbo, 2026-12-29: "should we create a candidate branch, and merge in completed slices as they're ready?").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-062b-ops1"
git switch -c candidate/main/2026-12-29-3-attempt-1 9b65f3beadfe731478dbb648e04c2b2d9874509a
git merge --no-ff --no-commit 71dfada8694cda89f190dd62d3a34d37188addcd
git checkout c1d09639babca3b4015318799926a7079456cb15 -- AGENTS.md docs/AGENT_CONDUCT.md packages/limits/src/partRules/parts.contract.ts lint-counts.approved.json code-smells.approved.json
CI=true pnpm install --offline --frozen-lockfile
git add -A
git commit -m "slice-046f1 dalbo view checks says who has the workers, and whether a check is still running"
git merge --no-ff --no-commit 0d38eb07d7fb60808945588c668ed1424d3ddc9c
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git add -A
git commit -m "slice-062b evolu's store is looked after behind the interface every store has"
git merge --no-ff --no-commit 4a6c45ba556ca657e485dbfe13335b0d95e71c39
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git add -A
git commit -m "slice-062c the json store is behind the same interface, and part-rules' list is gone"
python3 -I /private/tmp/claude-501/s/468523279055/scratchpad/words388.py .
git add -A
git commit -m "rules: an approval of devalbo's is written with its time"
echo "dalbo: end candidate-062b-ops1"
```

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-062b-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the candidate of slices 046f1, 062b and 062c" caffeinate -i pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-3.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-062b-ops1-candidate-1"
```

**3. Its counts,** once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-062b-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-062b
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-062b/a3ebef87e417929a5e494b573a1e6676ead67ef8 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/a3ebef87e417929a5e494b573a1e6676ead67ef8
echo "dalbo: end counts-062b-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-062b-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only a3ebef87e417929a5e494b573a1e6676ead67ef8
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-062b-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-062b-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-062b-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `a3ebef87` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `9b65f3beadfe-20261229T025653368Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-062b-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-062b-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them, put in once they have: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-062b-ops1"
date -u
pnpm dalbo slice set slice-046f1 --state landed-on-main --note "landed on main at a3ebef87" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T04:49:16.922Z: if the landing check succeeds, do the merge, push the changes"
echo "exit $?"
pnpm dalbo slice set slice-062b --state landed-on-main --note "landed on main at a3ebef87" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T04:49:16.922Z: if the landing check succeeds, do the merge, push the changes"
echo "exit $?"
pnpm dalbo slice set slice-062c --state landed-on-main --note "landed on main at a3ebef87" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T04:49:16.922Z: if the landing check succeeds, do the merge, push the changes"
echo "exit $?"
date -u
echo "dalbo: end state-062b-ops1"
```

**8. The records, committed and pushed, before `main` is.** The guide's words for the three are there: `view checks` in `commands.md` and `recipes.md`, and the stores' in `stores.md` and `style-guide.md`. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-062b-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 046f1, 062b and 062c landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T04:49:16.922Z: if the landing check succeeds, do the merge, push the changes"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-062b-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-062b-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin a3ebef87e417929a5e494b573a1e6676ead67ef8:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-062b-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-062b-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-062b-ops1"
```

## After the land

- **Landed 2026-12-29, 05:25:43 UTC;** states `5RwuoO0C` (slice-046f1), `EyZx5Lrv` (slice-062b) and `2NntFVmj` (slice-062c), at 05:26:03; `records` pushed at `59f4959b3c539637afb85e753cec7e0481bf4962` by 05:26:19, and `main` by 05:26:25, 42 seconds after block 4 began.
- **The go was given ahead,** while the check ran: devalbo, 2026-12-29T04:49:16.922Z: "if the landing check succeeds, do the merge, push the changes". So the commands weren't shown first, this time alone.
- **This page wasn't read by another before the land:** cl-albo1 was asked to (cl-ops1/1338), and cl-ops1 hadn't been polled for the answer.
- **The check:** passed in one run, 36 m 55 s, 04:47:39 to 05:24:34, `mc_ETRB0lfK5FEF9Wx6IRQ`; 2,448 scenarios passed, and 1,268 are skipped by every run. The whole scenarios began 4 m 18 s in, on 7 of 13 workers, and took 32 m 37 s.
- **Counts:** 21 checkers, exit 0.
- **The build:** `a3ebef87e417-20261229T052551458Z`, in use, on for cl-ops1 alone.
- **The number of tests in each package,** beside the last landing's: 9,674 in all, 237 added and 32 gone. Fewer in two: `packages/limits`, 10 unit tests, and `packages/lint`, 2, both with `part-rules`' approved list, which slice-062c took away.
- **`dalbo view conflicts` after it:** slice-031i, `lint-counts.approved.json` alone; slice-031h1, on hold, 36 files; none for slices 023l, 047d and 060.
- **What was run beside the blocks:** outputs cut to their last lines or kept in a file, and between blocks 7 and 8 the script that looks for keys and tokens, 311 files: none.
