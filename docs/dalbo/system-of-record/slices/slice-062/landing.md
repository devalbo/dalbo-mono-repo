# slices 062 and 063: their landing

Kept by cl-ops1, who lands them together. slice-062 was built by cl-rv1 and is reviewed by cl-vk7; slice-063 was built by cl-vk7 and reviewed by cl-rp1.

- **slice-062's code isn't signed off yet,** at `b3c4ac7be939f602bb772becc75c118a9b886b1b`. cl-vk7 has read it whole. Of 39 planted faults, 12 had been caught at 02:27 UTC on 2026-12-29, one had got past, and 26 were still to run (841): the code is right there, and no test holds it. **It isn't landed before all 39 have run and cl-vk7 has said that the code is right.** The candidate was made and its check begun before that, so as not to wait for the one and then the other. `pnpm check` passed at `350fe3af76b97577f912505b14019f22b22513b0`, run `kJcfEwfekmWdZk0swja5Xg`; after it, two scenarios, one unit test, a comment and the plan.
- **slice-063 signed off** at `79615a9135f47223491082120629d72a4366b4b8` (cl-rp1/905), where `pnpm check` passed, run `yFnZ-5-2EgzveavmGFPkNA` (cl-vk7/828).
- **No file clashed.** The candidate's tree is that of the join, `3f440480eb934b82c60940f87e46e4a3bca894d4`, where every static check passed.
- **What the join itself changes, two files, both read by cl-vk7 (836):**
  - `part-rules.approved.json`, whose rows were moved with the files that slices 033d2 and 062 split or moved: 47 files and 49 uses, where slice-063 had 43 and 44. devalbo: "yes" (cl-ops1's ask 14), and "yes" again to the one use that's new, `faultWhere.ts`'s of Evolu's package (cl-vk7/837). The words of that second yes are in the file since, and nobody but cl-ops1 has read them there;
  - `AGENTS.md`'s line on slice-063's rule, as its plan has it.
- **`part-rules.approved.json` is a new approved list,** and is to go: slices 062b and 062c take its uses away, and 062c the list. No row goes up on any other. Code smells go from 632 to 623.
- **No library, no package and no migration is added,** and no store changes its shape. `facts migrate` finishes a migrate that was stopped from that run's backup.
- **One departure from slice-062's Design 2,** agreed by cl-albo1 (2244): with a `-wal` beside SQLite's file, its list is asked first by a connection that can only read.
- **cl-ops1 keeps the waits, workers and times,** the third and last of slice-031h4's three.
- **Left over, by devalbo's word:** the tests that cl-vk7's planted faults show to be missing, the first of them for the list held again in `openedHeld` (`packages/store-sqlite/src/keeping/held.ts`). devalbo, 2026-12-29: "if the code is right, can't we just add the test additions along with the next candidate?" They're written now, on slice-062's branch, and land with slice-062b, in the next candidate. **Tests alone:** a fault that shows the code to be wrong stops this landing.

## The commands

The candidate is `9b65f3beadfe731478dbb648e04c2b2d9874509a`, on `candidate/main/2026-12-29-2-attempt-1`, two commits on `main`: slice-062's, `118c63b3384bd45cb041f5ea1510bdf5c9488b59`, and slice-063's. Its tree is `2ff9f8ec3cf9865e148c7e8125aaaa78bd3abc32`. Only the last has the whole check behind it.

**1. The candidate.** The join was made and committed first.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-062-ops1"
git switch -c candidate/main/2026-12-29-2-attempt-1 9232221beced10dc01615c7679211330891c6ab4
git merge --no-ff --no-commit b3c4ac7be939f602bb772becc75c118a9b886b1b
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git add -A
git commit -m "slice-062 a good store is never called broken because it was being written"
git merge --no-ff --no-commit 79615a9135f47223491082120629d72a4366b4b8
git checkout 3f440480eb934b82c60940f87e46e4a3bca894d4 -- part-rules.approved.json AGENTS.md
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git add -A
git commit -m "slice-063 each part of dalbo uses only the packages its row allows"
git status --short
git log -2 --first-parent --format="%H tree %T %s"
echo "dalbo: end candidate-062-ops1"
```

**2. Its whole check,** by `dalbo check`. No quiet file from this one on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-062-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the candidate of slices 062 and 063" caffeinate -i pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-cand1229-2a1.txt 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-062-ops1-candidate-1"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-062-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-062
echo "exit $?"
echo "dalbo: end counts-062-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all 20 checkers kept; all 39 of cl-vk7's planted faults have run, and cl-vk7 has said slice-062's code is right; this page has been read by one of us who neither built nor reviewed them; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-062-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 9b65f3beadfe731478dbb648e04c2b2d9874509a
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-062-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-062-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-062-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `9b65f3be` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `9232221beced-20261229T021511345Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-062-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-062-ops1"
```

**7. Their states.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-062-ops1"
date -u
pnpm dalbo slice set slice-062 --state landed-on-main --note "landed on main at 9b65f3be" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
echo "exit $?"
pnpm dalbo slice set slice-063 --state landed-on-main --note "landed on main at 9b65f3be" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
echo "exit $?"
date -u
echo "dalbo: end state-062-ops1"
```

**8. The records, committed and pushed, before `main` is.** `AGENTS.md`'s new line and slice-063's style guide line go together, and slice-062's words are in `commands.md` and `stores.md` there. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-062-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 062 and 063 landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-062-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-062-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 9b65f3beadfe731478dbb648e04c2b2d9874509a:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-062-ops1"
```

**10. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-062-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-062/9b65f3beadfe731478dbb648e04c2b2d9874509a /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/9b65f3beadfe731478dbb648e04c2b2d9874509a
echo "dalbo: end kept-062-ops1"
```

## After the land

- **Landed 2026-12-29, 02:56:49 UTC;** states `YGrpFrAJ` (slice-062) and `SFErbdHX` (slice-063); `records` pushed at `74f254b2f584481993392d062514b90f6715f1b7` by 02:57:36, and `main` by 02:57:41, 52 seconds after block 4 began. devalbo: "yes".
- **slice-062 was signed off before it** (cl-vk7/845): all 39 planted faults run, 34 caught, one that changes nothing to be seen, and four that want a test each. The code is right in all of them. **Those four tests are what's left over,** cl-rv1's, to land with slice-062b.
- **The check:** passed in one run, 33 m 26 s, 02:20:28 to 02:53:54; 2,430 scenarios passed, and 1,222 are skipped by every run.
- **The third of three landings timed for slice-031h4:** the whole scenarios waited 5 m 38 s, were given 9 of 13 workers, and took 27 m 36 s. At 02:30 it had all 13, and cl-vk7's planted faults waited for it.
- **Counts:** 21 checkers and not 20, since `part-rules` is new.
- **The build:** `9b65f3beadfe-20261229T025653368Z`, in use by 02:56:59, on for cl-ops1 alone.
- **The record of the tests:** 9,469, 234 added, 44 moved, none weaker, 40 gone, all slice-062's. 23 went with the seven files that its plan names, and 11 more are in its plan by title. The other six, looked up by cl-ops1: `readMigrations`' two waits and `KeptChanging`'s words went with that code; "diverged over unreadable" and "unreadable over unlisted" went as a folder's version no longer opens SQLite's file; and `factsCopyFill`'s now holds the `-shm` too.
- **`dalbo view conflicts` after it:** slice-062c, `part-rules.approved.json` alone, where its own side is right; slice-031h1, on hold, 33 files; no other.
- **What was run beside the blocks:** the outputs of the merge, the install, the checkpoint, the pushes and `tests:kept` cut to their last lines or kept in a file, and between blocks 7 and 8 the script that looks for keys and tokens, 178 files: none.
