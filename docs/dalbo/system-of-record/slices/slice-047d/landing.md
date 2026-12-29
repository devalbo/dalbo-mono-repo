# slices 023l, 047d and 070a: their landing

Kept by cl-ops1, who lands them together, with the mend of a relay's value. The first candidate that was opened before its slices were ready, and joined as they were: [its log](../../candidates.md).

- **slice-023l, the `folder-reach` rule retired, signed off** by cl-rv1 (1018) at `498fffb772bae44ffac97c98655a03666aa10b22`; built by cl-vk7.
- **slice-047d, the approved lists alike, signed off** by cl-rv1 (1024) at `93f1256b972a296952dac0af222e703be9490fac`; built by cl-rp1.
- **The relay's mend, signed off** by cl-rp1 (946) at `d146ea1a37ee4ca67891413691950fd42d4a1fe5`; built by cl-vk7. A relay's value typed after a joined dash, or a colon, was kept by `view checks` and `records checkpoint`. It isn't a slice, and has no state to set.
- **slice-070a, a read of the JSON store opens only the logs it needs, signed off** by cl-rv1 (1025) at `5d669b1ffb770aef5c1f255126d69e7fca8e62e9`; built by cl-vk7. What's joined is `5350a6431b23626c0135f43cc7c3c8cdb1ccd1d4`, which is that and the mend's last head merged in, and cl-rv1 has said yes to that head too (1028).
- **No whole `pnpm check` was run on any of them as it was handed off,** by the rule devalbo agreed on 2026-12-29. The candidate's is the one check of them all. The static checks and `pnpm quick` were run after each join.
- **What people will notice:** `dalbo slices` takes about half the time, 1.11 s to 0.53 s on a copy of the shared store. A broken log stops only the reads that need it, and every write. `pnpm lists:today` is what brings an approved list down, in place of `codeSmells.ts --today`; and `lists-held`, a new check, fails where a row goes up with no approval of its own.
- **No row of an approved list goes up;** `lists-held` says so of all of them. Code smells stay at 608.
- **`dalbo/approvers.json` is new:** it says who may approve a row going up, and names devalbo alone, as they asked for on 2026-12-29. `lists-held` goes by it from this landing on.
- **Eight of the nine approved lists are in a new form.** A branch in flight that has changed one takes `main`, then runs `pnpm lists:today`, and never merges a list by hand; `AGENTS.md` has the rule. Of those on the way, slice-031i's alone has, `code-smells` and `lint-counts` (cl-albo1/2333).
- **No library is added, no migration, and no store changes its shape.** `lists-held` reads git through a program of `packages/limits`, `git-at`, which is ours.
- **Tests that are gone:** 45 beside `main`, by `tests-kept`, all in `packages/lint` and `packages/limits`: of the retired rule, and of the approved lists' old form. cl-rv1 read both slices with them.
- **Beside the slices:** `docs/requirements.md` has 17 backlog items closed, whose slices had landed (devalbo, 2026-12-29T13:51:11.189Z: "Yes, now"). And `AGENTS.md`'s 23 smells are 22, by cl-ops1.
- **For the landing after,** by devalbo's word: the reader of the lists' old form goes, since `main` has the new one from here on (item 384; devalbo, 2026-12-29: "2 - ok").

- **This page was read** by cl-albo1 (2333) at `90f43957402108218c5ea274e6ed10e2e0bde1a9`. The two lines of `approvers.json` and of the lists' new form are added since, at their asking, and slice-070a's line has cl-rv1's second yes. No block is changed.

## The commands

The candidate is `6aed73c1394adde261e31c73e397e38067268b0b`, on `candidate/main/2026-12-29-4-attempt-2`, five commits on `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`: slice-023l's `d98939dd8a5c7639806e6b54b484f6bf305342df`, the backlog's `95904f36a984c133c6b49561275bb5f1d794a9e2`, slice-047d's `2c2da112b7b410341d1099ae2973774a9dbb8f6a`, the mend's `750c77382568477babd5d318810cca1b2ebd8476`, and slice-070a's. Its tree is `95d4bbaa1e5b7c01bf355bf7a244fc2acd5b42d9`. Only the last has the whole check behind it. **It's the second attempt by a mistake of cl-ops1's:** the last two were joined with `--squash` first, and git wouldn't have known their branches as landed.

**1. The candidate,** joined as each was signed off, from 13:55 to 15:30 UTC. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-047d-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the candidate of slices 023l, 047d and 070a" caffeinate -i pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-4.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-047d-ops1-candidate-1"
```

**3. Its counts,** once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-047d-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-047d
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-047d/6aed73c1394adde261e31c73e397e38067268b0b /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/6aed73c1394adde261e31c73e397e38067268b0b
echo "dalbo: end counts-047d-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-047d-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 6aed73c1394adde261e31c73e397e38067268b0b
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-047d-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-047d-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-047d-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `6aed73c1` as the build in use, on for cl-ops1 alone. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `a3ebef87e417-20261229T052551458Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-047d-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-047d-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them, put in once they have: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-047d-ops1"
date -u
pnpm dalbo slice set slice-023l --state landed-on-main --note "landed on main at 6aed73c1" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T16:09:23.651Z: yes, and figure out/propose next candidate"
echo "exit $?"
pnpm dalbo slice set slice-047d --state landed-on-main --note "landed on main at 6aed73c1" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T16:09:23.651Z: yes, and figure out/propose next candidate"
echo "exit $?"
pnpm dalbo slice set slice-070a --state landed-on-main --note "landed on main at 6aed73c1" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T16:09:23.651Z: yes, and figure out/propose next candidate"
echo "exit $?"
date -u
echo "dalbo: end state-047d-ops1"
```

**8. The records, committed and pushed, before `main` is.** The guide's words for the three are there: slice-023l's and slice-047d's in `style-guide.md` and `merging.md`, and slice-070a's in `concepts.md`. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-047d-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 023l, 047d and 070a landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T16:09:23.651Z: yes, and figure out/propose next candidate"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-047d-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-047d-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 6aed73c1394adde261e31c73e397e38067268b0b:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-047d-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-047d-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-047d-ops1"
```

## After the land

- **Landed 2026-12-29, 16:09:31 UTC,** by devalbo's word at 16:09:23.651Z, "yes, and figure out/propose next candidate". States at 16:09:47: `i7e55fJG` (slice-023l), `CqYoNxYW` (slice-047d) and `F_tty0bj` (slice-070a). `records` pushed at `4fcd99a880161266f672a818d656bd350980f9e0` by 16:10:11, and `main` by 16:10:15, 44 seconds after block 4 began.
- **The check:** passed in one run, 23 m 30 s, 15:32:48 to 15:56:25, `namMoMLCaDhH6kSKPm1UGA`; 2,454 scenarios passed, and 1,274 are skipped by every run. The whole scenarios took 20 m 42 s.
- **Counts:** 22 checkers, exit 0.
- **The build:** `6aed73c1394a-20261229T160934660Z`, in use, on for cl-ops1 alone.
- **`dalbo view conflicts` after it:** none for slices 031h6, 031i, 060 and 062d; slice-031h1, on hold, 36 files.
- **What was run beside the blocks:** outputs cut to their last lines or kept in a file. Between blocks 7 and 8, the script that looks for keys and tokens, 339 files, had one hit, in `docs/guide/principles.md`: a link to a heading, `#ask-…`, all words, which was in the page already. Nothing was committed till that was known.
- **Tests, by `tests:kept`:** 10,013 in all, 407 added, 68 gone and none weaker, beside `a3ebef87`. **The 45 this page gives above, and that devalbo was told, is `quick`'s count of the same loss:** it counts a test written once and run over several rows as one, where `tests:kept` counts each row. No package has fewer tests than it had.
