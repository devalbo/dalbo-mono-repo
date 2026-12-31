# slices 057f, 064b, 049c, 057i, 031h7, 057n, 057o, 040c and 033d3: their landing

**On `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.** Written before it was so, from the day the candidate was opened. **No block here is to be run till its check has passed and devalbo has said go.**

## What it is

- **`slice-062h.words`,** two lines that `facts migrate` says wrongly, let by at the last landing and mended first here (devalbo, 2026-12-30T17:40:04.103Z: "yes", to cl-albo1's ask 330). By cl-rv1, `5d5dcca6bcc762b0dc735f7a491aabe1da5ddf8a`; signed off by cl-vk7 (1026), after one comment was put right. In the candidate at `1f28e7e3442c7edb72250166b3e875f8459f9523`.
- **slice-057f, the stores' packages cleaned by hand,** by cl-rp1, `33b8a02ea5a7565be570a53472367d00a8f1bb5f`; signed off by cl-vk7 (1031). In the candidate at `ffd87d9251d73ad862e5682f786e18bc7633547a`. Three errors have new names, each ending in `Error`, and `STORE-20a`, which failed once in a while on `main`, is mended.
- **slice-064b, files moved and names changed by a command,** by cl-rp1, its tests by cl-rv1, `6b98f0bef0facefa8b87acf063d3afeac80cfb57`; signed off by cl-vk7 (1029). In the candidate at `2be2e79fb34ff074509f20cd3dd32a3032e55edc`, and its line of `AGENTS.md` at `28329a751a33c25fa6861fb3752365a990c30a51`.
- **slice-049c, what dalbo's parts use of each other is counted, and only goes down,** by cl-vk7, its tests by cl-rv1, `81ddebbc4901ae8fe6fe0819618ed321fef06ae1`; signed off by cl-rp1 (1071). In the candidate at `e75378bb491e2dd5f24c1a571f1a28019e936163`. It brings a new approved list, `subject-uses.approved.json`, by devalbo's yes of 2026-12-30T04:57:14.013Z.
- **`slice-069a.mends`, StrykerJS's setup put right** for a package whose tests use another's `shared-test/`, by cl-vk7, `dc4f7fa98f3a603db27aa3ecf1c824ff533848d3`; signed off by cl-rv1 (1156). In the candidate at `8ed8cb09da4b25c9cab590c8b18e41491388625a`. It changes only how tests find their packages. StrykerJS stays out of the package `dalbo` (devalbo, 2026-12-30T19:00:49.912Z).
- **`slice-062h.killed-at-the-migration`, tests alone:** `facts migrate` killed just as SQLite's migration is committed, which cl-vk7 tried by hand and found right (1030). And an answer that SQLite alone had, which slice-062h's plan names and no scenario held. By cl-vk7, `144cb6d19b8117a9db8f3b23d3d9e8ca652e8d2e`; signed off by cl-rv1 (1157). In the candidate at `8f681ef36917951cab4cdacea32189b0ea078f37`.
- **`slice-064b.gaps`, what StrykerJS found in slice-064b:** 28 tests, and `move` names a line once where it named it twice. By cl-rv1, `43de172e12bc7a469d0ce31a5cb88ed52c0c8cd5`; signed off by cl-rp1 at `df586cdcc46eba80ddca2a0f91f1e76b682fb10b` (1077), with `rename` mended of the same fault. In the candidate at `b30cd6a21941dc6670795d2b943f8262a4047826`.
- **slice-057i, the rest of `dalbo` cleaned by a command,** by cl-rp1; `fc6884f7ba9fcf9899299395023351b74b1a5dcb`; signed off by cl-vk7 (1041). In the candidate at `88fee10768590ed6203a6ad9c113979ab0757aef`. 771 files, most of them by four codemods; what dalbo prints is the same.
- **slice-031h7, two faults in the shared worker record mended,** by cl-rv1 (devalbo, 2026-12-30T23:08:19.432Z: "yes, but in the current candidate"). `3cf354d3025a0573ee4859bfdd4236f75bc02154`; signed off by cl-rp1 (1095). In the candidate at `1c1ed398bf17844ac8438032b996338ae95a73f0`.
- **slice-057n, the 37 code smells outside dalbo's own package cleared,** by cl-rv1; `d7306efcad12be10b016d62dce12d5058f287cba`; signed off by cl-rp1 (1099). In the candidate at `ba0c8c5c8b74b37a943cfa2aa60a624d99212582`.
- **slice-057o, the lint's finds in `version-control-git`, `store-tests` and `lint` cleared,** by cl-rv1; `2063fd21a094dd0b09144cf7b7709513fdf5b61f`; signed off by cl-vk7 (1061). In the candidate at `aa4988ca709cf4f0ede8da3d8c7d8b26c5892afb`. It also mends C-KEEPING-04, a test that proved nothing on the JSON store (devalbo, 2026-12-31T01:35:06.490Z: "2 - ok"). Every question put to git gives back its failure as an answer, by a contract that devalbo approved, 2026-12-31T03:48:58.795Z: "yes"; what's printed another way for it, they approved at 05:47:04.887Z and 06:36:16.313Z (cl-rv1's asks 13 and 14).
- **slice-040c, the 28 scenarios that waited for git are run,** by cl-vk7; `ead51edc9c95dbd409d21ac50f641ec4eb286f16`; signed off by cl-rv1 (1171). In the candidate at `135fbdfdd7bffbd5d3e96a2236b0a1b51838b28c`. Tests and pages alone.
- **slice-033d3, a trouble report says why a command was slow,** by cl-vk7; `06d9edcb457de5d5ca7051785ebd6cdf4987c20c`; signed off by cl-rp1 (1100). In the candidate at `b30d397411266a98b92d08d1e03e836ff746530b`. The line's words in the terminal are devalbo's, 2026-12-31T01:35:06.490Z: "1 - ok".
- **`slice-064b.gaps-2`, tests alone, for what no test of `codemods` caught:** by cl-rv1, finished by hand; `bd0203e130b6e23b3bf727f95863b54c19b87c27`; signed off by cl-rp1 (1103) at `5699406da4057a89e2aaf33f4a14c2b54239f5c8`, once one line of a test was changed, and it is (cl-rv1/1190). In the candidate at `d7c4090ebf060a411f3b00ddad870cf367920db8`. devalbo, 2026-12-31T06:45:51.836Z: "yes, finish the codemods tests by hand and add it to the candidate".
- **Two lines of no slice's:** `2705dc0debf4d3db3dc07aa7c98f306029648786`, `AGENTS.md`'s words for `dalbo view questions`, and `19d003265bf4e5bb5a956e5b0871baf60ba429c0`, which says that item 44 of the backlog is slice-079.
- **Leftovers:** three types given to nobody by their package's entry, `ReadAt` of `brands`, and `EverHeldAsked` and `TreeAt` of `version-control`. They go in slice-057p (devalbo, 2026-12-31T14:42:20.545Z: "yes"). **Put right on 2026-12-31, by cl-rp1/1104:** this said five, and `CommitUnknown` is used, and `VersionControlFailed` was gone already.
- **Its whole check:** passed at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31, 07:18:13 to 07:41:45Z, 23 m 32 s, the static stage and the tests, with nothing beside it.
- **STRESS-03 is run on the candidate, alone, after its whole check** (devalbo, 2026-12-30T20:22:58.473Z: "if necessary, a candidate landing run could run stress tests"). Slice-057f changes the stores' lock code, and that case failed once on two sets of stores, with other runs beside it, and passed by itself (cl-rp1/1071). The rest of the stress cases are the next daily's, though slice-057f's plan asked for a whole run (devalbo, 2026-12-30T20:19:36.230Z: "yes"). **It passed on all four sets of stores,** 2026-12-31, 07:41:58 to 07:46:53Z: JSON 55 s, SQLite 95 s, Evolu 189 s, and all together 288 s.

## The commands

The candidate is `d7c4090ebf060a411f3b00ddad870cf367920db8`, on `candidate/main/2026-12-30-1-attempt-1`, from `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`. It's 17 commits on `main`, and its tree is `82142d602fb80a15564a8df5a8997acee5781c2b`. Only the last has the whole check behind it.

**1. The candidate,** joined as each is signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-057f-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the landing check: slices 057f, 064b, 049c, 057i, 031h7, 057n, 057o, 040c and 033d3" caffeinate -is pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1230-1.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-057f-ops1-candidate-1"
```

**2b. STRESS-03,** once the whole check has ended, by itself.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run stress-057f-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the landing: STRESS-03, for slice-057f's locks" caffeinate -is pnpm stress --tagsFilter test-id:STRESS-03 > /private/tmp/claude-501/s/468523279055/scratchpad/stress-1230-1.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end stress-057f-ops1-candidate-1"
```

**3. Its counts, and where its scenarios' time went,** each in a folder of its own. **The times stop nothing:** where they aren't kept, it's said, and the landing goes on. The counts are kept once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-057f-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-057f
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-057f/d7c4090ebf060a411f3b00ddad870cf367920db8 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/d7c4090ebf060a411f3b00ddad870cf367920db8
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
pnpm scenarios:times
echo "exit $?"
echo "dalbo: end counts-057f-ops1"
```

**4. The land.** Only once the check and STRESS-03 have passed; block 3 has ended 0 with all its checkers kept; and this page has been read. devalbo's go is given, on that condition, 2026-12-31T07:12:17.029Z: "ok, start the candidate and land it if its checks are successful".

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-057f-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only d7c4090ebf060a411f3b00ddad870cf367920db8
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

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `d7c4090ebf06-` and a time as the build in use, on for everyone. **A build that isn't used stops nothing:** everyone stays on the one before, `11f02974367b-20261230T182504972Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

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
pnpm dalbo slice set slice-057f --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-064b --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-049c --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-057i --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-031h7 --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-057n --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-057o --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-040c --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
echo "exit $?"
pnpm dalbo slice set slice-033d3 --state landed-on-main --note "landed on main at d7c4090ebf060a411f3b00ddad870cf367920db8" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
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
pnpm dalbo records checkpoint --subject "records: slices 057f, 064b, 049c, 057i, 031h7, 057n, 057o, 040c and 033d3 landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-31T07:12:17.029Z: ok, start the candidate and land it if its checks are successful"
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
git push origin d7c4090ebf060a411f3b00ddad870cf367920db8:refs/heads/main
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

**11. Everybody is told:** the build in use and the one before, by name, and the line `pnpm dalbo --version` prints. Each reads it, and merges `main` in at their next step. **The message names who writes retro notes for each slice: its designer, its builder and its reviewers** (cl-rp1/1084).

## Its lines for the changelog

They go in the page of the day it lands (UTC), written as each slice joins.

### For anyone running dalbo

- **New: a trouble line says what a slow command, or a lock held too long, spent its time on:** at work, waiting for a lock, waiting for git or another program, or kept waiting by the computer or the network. The report has the memory too, and which part of the pages the lock was held for. (slice-033d3)
- **Changed: `facts migrate` says rightly what it finished,** whether or not an earlier run was stopped, and its help says that every store is brought up in one run. (`slice-062h.words`)
- **Changed: where git can't be asked,** a dalbo command that ends for it prints no `[cause]` when git couldn't be started. (slice-057o)

### For anyone working on dalbo

- **New: `pnpm codemod move` and `pnpm codemod rename`** move files and change names, and take every import with them. (slice-064b)
- **New: `subject-uses`,** a check. What dalbo's parts use of each other is counted by pair, in `subject-uses.approved.json`, and may only go down. A new file has its part named in `HOLDS`. (slice-049c)
- **Changed: every package but `dalbo` is at no code smells,** so a new one there fails `pnpm check`. (slices 057f and 057n)
- **Changed: the codemods have been run over the rest of `dalbo`,** 771 files. With a branch open, run the same ones on it before you merge `main`, as `packages/codemods/README.md` says. (slice-057i)
- **Changed: the 28 scenarios of `slice start` and `slices` that waited for git are run.** (slice-040c)
- **Fixed: a test run waits for every kind of SQLite's "busy",** and no longer stops for a bad row of another run that has ended. (slice-031h7)
- **Fixed: `STORE-20a`, a test that failed once in a while.** Three errors have new names, `VersionOneRowsHeldError`, `StoppedError` and `PagesAfterStoreError`; what a person is told is the same. (slice-057f)
- **Fixed: StrykerJS finds a package's tests that use another's `shared-test/`.** (`slice-069a.mends`)
- **Changed: `lint`, `store-tests` and `version-control-git` are at no lint finds,** so a new one there fails `lint-counts`. (slice-057o)
- **Changed: a check's program that can't ask git says git's words and fails cleanly,** `pnpm quick`, `tests-kept` and `lists-held` among them, where it ended with a stack. `quick` and `tests-kept` end 2 for it, where they ended 1. (slice-057o)
- **Changed: a question to version control gives back its failure as an answer,** `answered`, `failed` or `commit-unknown`. `lists-held` and the daily's `code-smells` part stop where a repo has lost a file's text, where they used to carry on. (slice-057o)
- **Fixed: a codemod run with `--write` can't take "git can't say" for "all of it is committed" without a test failing.** (slice-057o)
