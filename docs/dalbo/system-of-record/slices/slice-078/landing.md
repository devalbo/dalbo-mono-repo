# slice-078 and STRESS-04's mend: their landing

**On `main` at `2b819fe5f39af701f89678c3dba78d5882a53e94`, 2026-12-31T21:00:11Z.** Written before it was so, from the day the candidate was opened.

## What it is

- **slice-078, dalbo installed by a stranger, from GitHub, by one page:** `packages/dalbo/INSTALLING.md`. By cl-rp1; its features and `pnpm e2e` by cl-vk7, signed off by cl-rp1 (1113). devalbo, 2026-12-31T15:13:07.380Z: "1 - a, as long as we get a couple of feature/scenario files for the happy path; 2 - a; 3 - a; maybe we should do this as a single slice candidate". Signed off by cl-vk7 at `7a2e0c15eb12ea6d1906246fb2cd10740ff143c1` (1070, 1071), its three finds mended. That commit is one line of a test's title, and cl-rp1 said yes to it (1119). In the candidate at `2b819fe5f39af701f89678c3dba78d5882a53e94`.
- **STRESS-04's mend, slice-062l in the plans,** tests alone, by cl-ops1: `5aa8c88a20d234d6f429bda3f036b76ea013d09b`; signed off by cl-rv1 (1192), its one find mended. In the candidate at `466ed2f3fbcf567f8f600c45785b0f9261339ae4`. devalbo, 2026-12-31T15:30:47.977Z: "fix stress 4 and put it in current candidate... demonstrate that test works with a low impact test, not full stress level".
- **Shown of STRESS-04, and not shown:** 13 kills on the three stores together passed, and all 13 failed with the next write kept out of Evolu. The full case, every step on all four sets of stores, hasn't been run since the mend.
- **No row of an approved list goes up, no library is new, and no store's shape changes.** Ten of our own packages move to dalbo's `devDependencies`: cl-vk7's yes (1066).
- **Its whole check:** passed at the second try, 2026-12-31, 20:37:56 to 20:57:40Z, 19 m 44 s, 23 of the 24 tasks of tests from the cache and all 2,654 scenarios run. The first, 20:02:42 to 20:36:48Z, failed on one scenario, ADD-05 on Evolu, which ran out of its step's 60 seconds: `suspected-flakes.md`, 2026-12-31. The commit was the same.
- **`pnpm e2e`** passed on the candidate, 4 of 4, 20:57:52 to 20:58:54Z.
- **Leftovers:** one, and it's not from here: ADD-05's setup starts dalbo 26 times in one step. Its mend is asked of devalbo for the next candidate.

## What's different from the last landing

1. **`pnpm e2e` in the candidate's folder,** once its whole check has passed: dalbo installed from the candidate's own commit, by the page, from a git address on this computer.
2. **`pnpm e2e --github main`, straight after `main` is pushed.** It's the first time that GitHub's own archive is installed, and nothing before the push can try it. It uses the network and no key of anybody's.
   - **It ends 2:** GitHub gave no answer, and nothing was tried. It's run again.
   - **It fails:** `main` works for us as before, and the install page doesn't work for a stranger. devalbo is told at once, and cl-rp1 mends it in the next candidate, or in one of its own.
3. **The rest is as before,** in this order: the whole check, `pnpm e2e`, the counts, the land, the install, the build, the states, the records committed and pushed, `main` pushed, `pnpm e2e --github main`, the record of the tests, and everybody told.

## The commands

The candidate is `2b819fe5f39af701f89678c3dba78d5882a53e94`, on `candidate/main/2026-12-31-1-attempt-1`, from `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`. It's 3 commits on `main`, and its tree is `05c50a0e89dd5f2eb6a1a3e7f02f3d90f26c65f7`. devalbo's go is given on a condition, 2026-12-31T20:02:05.048Z: "run the landing if the checks pass". **Where a block doesn't end as it should, nothing after it is run, and devalbo is told.**

**1. Its whole check.** It has to say that both stages passed, and end 0.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-078-ops1"
date -u
uptime
DALBO_CHECK_FOR="the landing check: slice-078 and STRESS-04's mend" caffeinate -is pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1231-1.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-078-ops1"
```

**2. dalbo installed from the candidate's own commit,** in the candidate's folder, once the check has ended.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run e2e-078-ops1"
date -u
DALBO_CHECK_FOR="the landing: slice-078's install tests" caffeinate -is pnpm e2e
echo "exit $?"
date -u
echo "dalbo: end e2e-078-ops1"
```

**3. Its counts and its scenarios' times.** The times stop nothing.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-078-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-078
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-078/2b819fe5f39af701f89678c3dba78d5882a53e94 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/2b819fe5f39af701f89678c3dba78d5882a53e94
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
echo "dalbo: end counts-078-ops1"
```

**4. The land.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-078-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 2b819fe5f39af701f89678c3dba78d5882a53e94
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-078-ops1"
```

**5. The install, in the main checkout.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-078-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-078-ops1"
```

**6. The build.** `pnpm dalbo:use` has to name `2b819fe5f39a-` and a time, on for everyone. **A build that isn't used stops nothing:** everyone stays on `d7c4090ebf06-20261231T074830807Z`, which can run the blocks after it, since no store's shape changes; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-078-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-078-ops1"
```

**7. Its state.** slice-062l was never started, and its state is left for cl-albo1, who wrote its plan.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-078-ops1"
date -u
pnpm dalbo slice set slice-078 --state landed-on-main --note "landed on main at 2b819fe5f39af701f89678c3dba78d5882a53e94" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T20:02:05.048Z: run the landing if the checks pass"
echo "exit $?"
date -u
echo "dalbo: end state-078-ops1"
```

**8. The records, committed and pushed,** once they've been looked over for keys and tokens. Where this doesn't end 0, `main` isn't pushed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-078-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slice-078 landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T20:02:05.048Z: run the landing if the checks pass"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-078-ops1"
```

**9. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-078-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 2b819fe5f39af701f89678c3dba78d5882a53e94:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-078-ops1"
```

**10. dalbo installed from GitHub itself,** straight after.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run github-078-ops1"
date -u
caffeinate -is pnpm e2e --github main
echo "exit $?"
date -u
echo "dalbo: end github-078-ops1"
```

**11. The record of the tests, in the background.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-078-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-078-ops1"
```

**12. Everybody is told:** the build in use and the one before, cl-rp1 to follow the page by hand once, and each of slice-078's writers and reviewers asked for retro notes.

## Its lines for the changelog

### For anyone running dalbo

- **New: dalbo installs in another project straight from GitHub,** with pnpm, and with no account or key: `packages/dalbo/INSTALLING.md`. It needs Node 26.15.1 or later and pnpm 12, and has been tried on a Mac only. (slice-078)
- **New: `slice start` has a plan template of its own** where the repo has none. (slice-078)

### For anyone working on dalbo

- **New: `pnpm e2e`** installs dalbo in another repo by its page, from your folder's commit, and uses it. Commit first: what isn't committed isn't tried. `pnpm e2e --github main` does it from GitHub. It's run before each landing, by each daily, and after each push; never by `pnpm check`. (slice-078)
- **Changed: `INSTALLING.md`'s commands are run by those tests,** so a command changed there needs its step changed too. (slice-078)
- **Fixed: STRESS-04 knows that the next write finishes one that was killed.** It looks at the stores after the read and after that write, and holds the write itself to be whole in every store. (slice-062l)
