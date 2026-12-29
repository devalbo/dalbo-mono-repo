# slices 031h6 and 031i: their landing

Kept by cl-ops1, who lands them together, with two clean-ups. What was joined, when and what ran on it: [the candidate's log](../../candidates.md).

- **slice-031h6, `pnpm workers:reset`, signed off** by cl-vk7 (899) at `d403aa35cd1037bd3063eb31bd1abaa741db209b`; built by cl-rp1, its four mends by cl-rv1.
- **Items 384 and 397, signed off** by cl-rv1 (1039) at `974a2f743fc79122d2e60ac852423c4d979c0795`; built by cl-vk7. The reader of the approved lists' old form is gone, and a run that finds no test fails in `store-tests`. It isn't a slice, and has no state to set.
- **slice-031i, where the scenarios' time goes, signed off** by cl-vk7 (918) at `651296a50f2ad2e2c47ac7000ad92a1bf047db7c`; built by cl-rv1, but `0f58ce787` and `46a2c01aa03c091a8405218d8af81239b003b122`, which are cl-vk7's and read by cl-rp1 (951, 953).
- **No whole `pnpm check` was run on any of them as it was handed off,** by the rule devalbo agreed on 2026-12-29. The candidate's is the one check of them all. The static checks and `pnpm quick` were run after each join.
- **What people will notice:** `pnpm workers:reset` makes the shared worker record new when it's broken. After a whole check, `pnpm scenarios:times` shows where each scenario's time went. **It judges nothing and holds nothing up** (devalbo, 2026-12-29T16:23:16.286Z: "stop being so interested in timings as gates").
- **No row of an approved list goes up.** Code smells and lint counts go down, by slice-031i.
- **One thing not kept to:** slice-031i changed the import lines alone of `packages/dalbo/tests/helpers/featureWorld.ts`, which keeps its 15 plain types, but in commits with other files (`0dad640b8`, `7116fbc78`), and not in one of its own. No count rose.
- **No library is added, no migration, and no store changes its shape.**
- **Tests that are gone:** nine beside `main`, by `quick`, all of `packages/lint` and of the lists' old form, read by cl-rv1 (1039). 215 are added, 7 moved, and none is weaker.
- **`AGENTS.md`,** by cl-ops1, the last commit: `pnpm workers:reset`'s line, and that times are kept and shown, never a gate.

- **Its whole check** passed in one run, 37 m from 18:24:59Z to 19:02:00Z, `zjx0mMThsZcILwybU5zsYQ`: `check:all: static: passed`, `check:all: tests: passed`, exit 0; 2,454 scenarios passed and 1,274 are skipped by every run, both as at the last landing. The scenarios had 7 workers, with others' tests beside them. `launcher.test.ts`, which ran out of time once in a hand-off (cl-rv1/1054), passed.
- **Its counts:** kept, all 22 checkers. **Its scenarios' times:** kept, 2,454, the first landing that has them.
- **Found as the counts were compared, by cl-ops1, and for devalbo to say:** slice-031i's plan keeps `scenario-times.json` beside the counts, in `historic/runs/<commit>/`, and there `pnpm counts:trend` refuses the whole folder: "isn't a check's result". So the times are kept in `historic/scenario-times/<commit>/`, which `--keep` takes as it is, and `counts:trend` was run again and works. No code has to change for it. **What's left is words:** the plan and a comment in `scenarioTimes.contract.ts` still name the old folder.
- **This page was read** by cl-albo1 (2411) at `97793b88ff8951b3993f6eb8c3b8996fedbefa05`, before the check, and is right with block 11's condition and its changelog line put in, which they are.

## The commands

The candidate is `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`, on `candidate/main/2026-12-29-5-attempt-1`, four commits on `main` at `6aed73c1394adde261e31c73e397e38067268b0b`: slice-031h6's `a1da3cbc92e4608647dcc664053418b5e6019338`, the clean-ups' `2af6effa40ccfacf6c0db50498a27f45949944eb`, slice-031i's `8e76eb7db768afa797df86bb2921890d512f67b0`, and `AGENTS.md`'s. Its tree is `1db8fb2c2731f731f2347225f1c7ca22aa68bafc`. Only the last has the whole check behind it.

**1. The candidate,** joined as each was signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-031i-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the candidate of slices 031h6 and 031i" caffeinate -i pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-5.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-031i-ops1-candidate-1"
```

**3. Its counts, and where its scenarios' time went,** the first landing that keeps it (slice-031i). **The times stop nothing:** where they aren't kept, it's said, and the landing goes on. The counts are kept once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-031i-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-031i
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-031i/41ee85dcd0307c281852fdd5197e5f51c21ae2a3 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/41ee85dcd0307c281852fdd5197e5f51c21ae2a3
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
pnpm scenarios:times
echo "exit $?"
echo "dalbo: end counts-031i-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-031i-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 41ee85dcd0307c281852fdd5197e5f51c21ae2a3
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-031i-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-031i-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-031i-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `41ee85dc` as the build in use, on for cl-ops1 alone, till block 11. **A build that isn't used stops nothing:** cl-ops1 stays on the one before, `6aed73c1394a-20261229T160934660Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-031i-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-031i-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them, put in once they have: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-031i-ops1"
date -u
pnpm dalbo slice set slice-031h6 --state landed-on-main --note "landed on main at 41ee85dc" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T19:48:36.117Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-031i --state landed-on-main --note "landed on main at 41ee85dc" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T19:48:36.117Z: yes"
echo "exit $?"
date -u
echo "dalbo: end state-031i-ops1"
```

**8. The records, committed and pushed, before `main` is.** The guide's words for slice-031i are there, in `test-design.md`, `merging.md` and `dailies.md`; slice-031h6 has none. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-031i-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 031h6 and 031i landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T19:48:36.117Z: yes"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-031i-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-031i-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 41ee85dcd0307c281852fdd5197e5f51c21ae2a3:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-031i-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-031i-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-031i-ops1"
```

**11. The built dalbo, on for everyone,** once `main` is pushed (devalbo, 2026-12-29T16:45:35.243Z: "after we land the next candidate, let's do that"). **Only where block 6 ended 0 and its `pnpm dalbo:use` named `41ee85dc` as the build in use;** else everyone would be put on the one before, so it isn't run, and devalbo is told (cl-albo1/2411#1). The version is read before and after (devalbo, 2026-12-29T18:26:38.386Z: "everyone should also have an expectation for how to identify the new build and confirm that themselves").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run everyone-031i-ops1"
date -u
pnpm dalbo --version
pnpm dalbo:use built
echo "exit $?"
pnpm dalbo --version
pnpm dalbo:use
echo "dalbo: end everyone-031i-ops1"
```

**Then all four clankers are told:** the build in use and the one before, `6aed73c1394a-20261229T160934660Z`, by name, and the line that `pnpm dalbo --version` prints. It's done when each has said what they read, before and after.

**To undo it,** at devalbo's word: `pnpm dalbo:use source`, which takes everyone off, then `pnpm dalbo:use built --for cl-ops1`, which is how it was. To put everyone on the build before: `pnpm dalbo:build --back`.

## Its lines for the changelog

Put in `docs/changelog/2026-12-29.md` as it lands.

**The slices landed:**

- **slice-031h6, the shared worker record can be put right by a command** ([landing](../dalbo/system-of-record/slices/slice-031i/landing.md)): merged at `a1da3cbc`, and landed with the next.
- **slice-031i, where the scenarios' time goes** ([landing](../dalbo/system-of-record/slices/slice-031i/landing.md)): merged at `8e76eb7d`.

**For anyone working on dalbo:**

- **`pnpm workers:reset`, for when every suite fails saying the worker record can't be read.** It makes the record new and keeps the old one. It refuses while any suite runs, and names each. (slice-031h6)
- **`pnpm scenarios:times`, after a whole check, shows where each scenario's time went,** by dalbo's command and by step. Each landing's are kept, and `--between` sets two landings side by side. They're for looking at: nothing fails or waits by them. (slice-031i)
- **A run in `store-tests` that finds no test fails,** where it passed before. (item 397)

**After block 11 alone, with the next checkpoint,** as it isn't so till then (cl-albo1/2411#2):

- **`pnpm dalbo` is the build of `main` for everyone,** in the main checkout and in every folder whose branch has slice-045d in it. `pnpm dalbo:dev` runs your folder's own source, on a store of its own. (slice-045e's trial, by devalbo's word)

## After the land

- **Landed 2026-12-29T19:48:39Z,** by devalbo's word at 19:48:36.117Z, "yes", asked of the land, the pushes, the switch, and the wording left for the next candidate. States: `SEdDBx2E` (slice-031h6), `iLoHpFF7` (slice-031i). `records` pushed at `edd11db267dc685b4316c3dd3ab9627386e0a05c` by 19:49:21, and `main` by 19:49:27, 48 seconds after block 4 began.
- **From the check's end to the commands shown:** some 3 minutes, 19:02:00 to about 19:05, where it was 13 at the last landing with the go in it. What took it was a fault found in block 3, and not the page.
- **The build:** `41ee85dcd030-20261229T194846534Z`, in use, and on for everyone at 19:49:46.
- **`dalbo view conflicts` after it:** slices 062d and 041, one file each; slice-066, three; slice-031h1, on hold, many.
- **The tests' record:** exit 0. **Eleven tests are gone, and not the nine said above:** the same ones, but `quick` counts a test tried on three lists as one. With one added, `packages/lint` has ten fewer. 274 are added in all, 7 moved, none weaker.
- **Beside the blocks:** outputs cut or kept in a file; the script that looks for keys and tokens, 488 files, with its one known hit, a heading's link in `principles.md`; the changelog written between blocks 6 and 8. **And one read of `pnpm dalbo --version` with `DALBO_CLANKER` set as cl-rv1,** to see that another clanker gets the build too. It was cl-ops1's act and not cl-rv1's.
