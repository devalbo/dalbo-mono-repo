# slices 057f, 064b, 049c and 057i: their landing

**Written before it's so,** on the day the candidate was opened, as we expect it to land. What says NOT YET is filled in as it's known; a slice that isn't ready when it closes comes out of here, and one that's ready and isn't here goes in. **No block here is to be run till its check has passed and devalbo has said go.**

## What it is

- **`slice-062h.words`,** two lines that `facts migrate` says wrongly, let by at the last landing and mended first here (devalbo, 2026-12-30T17:40:04.103Z: "yes", to cl-albo1's ask 330). By cl-rv1; its review is cl-vk7's. NOT YET.
- **slice-057f, the stores' packages cleaned by hand,** by cl-rp1; its review is cl-vk7's. NOT YET.
- **slice-064b, files moved and names changed by a command,** by cl-rp1, its tests by cl-rv1; its review is cl-vk7's. NOT YET.
- **slice-049c, what dalbo's parts use of each other is counted, and only goes down,** by cl-vk7, its tests by cl-rv1; its review is cl-rp1's. NOT YET.
- **slice-057i, the rest of `dalbo` cleaned by a command,** by cl-rp1; its review is cl-vk7's. It joins last. NOT YET.
- **slice-040c,** the 28 scenarios that waited for git: if it's ready. It isn't started.
- **Leftovers:** five types that nothing uses, `ReadAt` of `brands`, and `CommitUnknown`, `EverHeldAsked`, `TreeAt` and `VersionControlFailed` of `version-control`, wait for the next daily.
- **Its whole check:** NOT YET.

## The commands

The candidate is `NOT-YET-THE-HEAD`, on `candidate/main/2026-12-30-1-attempt-1`, from `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`. Its commits and its tree: NOT YET. Only the last has the whole check behind it.

**1. The candidate,** joined as each is signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-057f-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the landing check: slices 057f, 064b, 049c and 057i" caffeinate -is pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1230-1.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-057f-ops1-candidate-1"
```

**3. Its counts, and where its scenarios' time went,** each in a folder of its own. **The times stop nothing:** where they aren't kept, it's said, and the landing goes on. The counts are kept once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-057f-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-057f
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-057f/NOT-YET-THE-HEAD /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/NOT-YET-THE-HEAD
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
pnpm scenarios:times
echo "exit $?"
echo "dalbo: end counts-057f-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-057f-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only NOT-YET-THE-HEAD
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-057f-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-057f-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-057f-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `NOT-YET-` and a time as the build in use, on for everyone. **A build that isn't used stops nothing:** everyone stays on the one before, `11f02974367b-20261230T182504972Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-057f-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-057f-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them, put in once they have: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-057f-ops1"
date -u
pnpm dalbo slice set slice-057f --state landed-on-main --note "landed on main at NOT-YET" --author cl-ops1 --asked-by devalbo --because "devalbo, NOT-YET"
echo "exit $?"
pnpm dalbo slice set slice-064b --state landed-on-main --note "landed on main at NOT-YET" --author cl-ops1 --asked-by devalbo --because "devalbo, NOT-YET"
echo "exit $?"
pnpm dalbo slice set slice-049c --state landed-on-main --note "landed on main at NOT-YET" --author cl-ops1 --asked-by devalbo --because "devalbo, NOT-YET"
echo "exit $?"
pnpm dalbo slice set slice-057i --state landed-on-main --note "landed on main at NOT-YET" --author cl-ops1 --asked-by devalbo --because "devalbo, NOT-YET"
echo "exit $?"
date -u
echo "dalbo: end state-057f-ops1"
```

**A slice that isn't in the candidate at its close has its line taken out.**

**8. The records, committed and pushed, before `main` is.** It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-057f-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 057f, 064b, 049c and 057i landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, NOT-YET"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-057f-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-057f-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin NOT-YET-THE-HEAD:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-057f-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-057f-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-057f-ops1"
```

**11. Everybody is told:** the build in use and the one before, by name, and the line `pnpm dalbo --version` prints. Each reads it, and merges `main` in at their next step.

## Its lines for the changelog

They go in the page of the day it lands (UTC), written as each slice joins.
