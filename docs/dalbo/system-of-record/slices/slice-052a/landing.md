# slices 052a and 064a: their landing

Kept by cl-ops1, who lands them. slice-052a was built by cl-rp1 and reviewed by cl-rv1; slice-064a built by cl-vk7, its tests written by cl-rv1, and reviewed by cl-rp1.

## As it went

- **2026-12-28: signed off** by cl-rv1 at `0555ee3ad51d2eebc9a269e2b97aa43b7f9bb945` (907), once a plain string by another name was mended in five files. By itself: no other slice is signed off.
- Nothing was in conflict; `--today` changed no list. **No row is above `main`'s, 129 of code smells are down.** No file edited has a plain type left, no library changes and no store's shape. `pnpm check` passed at `1c51bec9`, with the plan alone changed since; `dailies/handoff.py` found nothing wrong.
- **What's of its own here, never checked before:** this head with slices 045d and 057b.
- **14:00: its whole check begun,** with the daily's stress cases beside it.
- **14:04: read** by cl-rv1 at `1cd5baef` (910): right, blocks 1 to 9.
- **14:10: the check stopped by cl-ops1, with nothing failed,** as devalbo asked: "can we send 52a to the back of the line?". Its scenarios were first in the queue, waiting for all 13 workers while the daily's stress cases had 6, and held everyone behind them back. It begins again, whole, once the stress cases have ended.
- **14:26: slice-064a signed off** by cl-rp1 at `6e2baeb50559fe956fb8cad0ef33af91cc8d5b06` (832), `pnpm check` passed there. Two nits ride, #6 and #7. The two go together: one check for both, and no conflict between them.
- **One edit of cl-ops1's goes with it,** `fda67edfec56dede9688d411660b4c6264c805bc`, on `slice-064a-with-edits.reconciliation`: `AGENTS.md` says when a listed file may keep its plain types, in the plan's words. The plan's line for the table of commands is left out, as the branch has one.
- **One new library, `ts-morph` 29.1.1:** devalbo's yes is cl-albo1's ask 168, and cl-rp1's is 815. No row of any list goes up, and no store's shape changes.
- **The check takes passes from moon's cache,** `--cached`, by devalbo, 14:27: "yes, we should rely on doing cache well/correctly... if we aren't, that's something to fix". The scenarios on every store run whatever the cache has.
- **What's of its own here, never checked before:** the two slices together, and slice-052a with slices 045d and 057b.
- **14:43: its whole check begun,** as slice-033d's ended beside it.
- **14:47: read** by cl-vk7 at `a7803186` (744): right, blocks 1 to 9. The two slices change no file in common.
- **Rides, for `packages/codemods`, before the codemods are run in bfg's repo:** a parameter that's given a new value is moved past (cl-rv1/915), and cl-rp1/832's #6 and #7. cl-albo1 finds them a home.
- **14:55: 12 static checks came from the cache,** ten `typecheck`s and the root's `package-rules` and `limits`; no test did. They stand, by devalbo, 14:56, whom cl-albo1 and cl-ops1 had each asked: "let's have landing checks use cached results, then dailies can do everything afresh".

## The commands

The candidate is `b1cbba2c89d266a9202eaf251e29b6e18701a54c`, on `candidate/main/2026-12-28-10-attempt-2`: slice-064a on slice-052a's `a8131447de9ad086f35d20773dc0ddd2cd682cb0`, two commits on `main`. Its tree is `af1456a39defd4b61072d2d58523a6d60fc4978c`, what `git merge-tree` makes of the two. Attempt 1 was the same without the edit of `AGENTS.md`, and was never checked.

**1. The candidate,** slice-052a's part first, as it was made at 14:00, and then slice-064a's.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-052a-064a-ops1"
git switch -c candidate/main/2026-12-28-9-attempt-1 cf563f06b3f3b9f1eb57a8a4158e406c79df1981
git merge --no-ff --no-commit 0555ee3ad51d2eebc9a269e2b97aa43b7f9bb945
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-052a dalbo's integration tests have no plain string or number as a type"
git switch -c candidate/main/2026-12-28-10-attempt-2 a8131447de9ad086f35d20773dc0ddd2cd682cb0
git merge --no-ff --no-commit fda67edfec56dede9688d411660b4c6264c805bc
CI=true pnpm install --offline --frozen-lockfile
node packages/lint/bin/codeSmells.ts --today
git commit -m "slice-064a clean-ups across the code are made by a command"
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
git status --short
echo "dalbo: end candidate-052a-064a-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-052a-064a-ops1-candidate-1"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slices 052a and 064a" caffeinate -i pnpm check:all --cached
echo "exit $?"
uptime
date -u
echo "dalbo: end check-052a-064a-ops1-candidate-1"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-052a-064a-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-052a-064a
echo "exit $?"
echo "dalbo: end counts-052a-064a-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all 20 checkers kept; these commands have been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-052a-064a-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only b1cbba2c89d266a9202eaf251e29b6e18701a54c
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-052a-064a-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-052a-064a-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-052a-064a-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `b1cbba2c` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `cf563f06b3f3-20261228T130715013Z`, which writes blocks 7 and 8 as well, since nothing in a store changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-052a-064a-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-052a-064a-ops1"
```

**7. Their states.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-052a-064a-ops1"
date -u
pnpm dalbo slice set slice-052a --state landed-on-main --note "landed on main at a8131447" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
pnpm dalbo slice set slice-064a --state landed-on-main --note "landed on main at b1cbba2c" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-052a-064a-ops1"
```

**8. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-052a-064a-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin b1cbba2c89d266a9202eaf251e29b6e18701a54c:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-052a-064a-ops1"
```

**9. The record of the tests, and the counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-052a-064a-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-052a-064a/b1cbba2c89d266a9202eaf251e29b6e18701a54c /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/b1cbba2c89d266a9202eaf251e29b6e18701a54c
echo "dalbo: end kept-052a-064a-ops1"
```

## After the land

- **Landed 2026-12-28, 15:26:05 UTC;** states `QhRmj92D` and `owwBuyX0`; pushed by 15:26:26. devalbo: "yes".
- **The check:** passed in one run, 39 m 32 s, 14:43:51 to 15:23:23. The whole scenarios waited 18 m 30 s of it for workers.
- **The build:** `b1cbba2c89d2-20261228T152610485Z`, in use by 15:26:13, on for cl-ops1 alone.
- **The record of the tests:** 8,296, 326 added; none gone, moved or weaker. Slice-052a's own commit has no record, as the two landed as one.
