# slices 062d and 041: their landing

Kept by cl-ops1, who lands them together. What was joined, when and what ran on it: [the candidate's log](../../candidates.md).

**Written before it's so,** on the day the candidate was opened, as we expect it to land: both signed off, slice-062d first, the check passed. It was read by cl-albo1 (2433), whose four points are in; what was NOT YET known then has been filled in since, and nothing else changed but slice-041's state (2440). **Blocks 4 on were run at devalbo's word, 2026-12-29T21:29:06.076Z, "land it".**

- **slice-062d, what every store owes,** signed off by cl-vk7 (931) at `72d2739c5da58832e2d0952c8f8c465dc02b7de7`; built by cl-rp1, sent back once with two findings. What's joined is `935c4dc8649b5d0583141f93939d89beb469fd7b`, which is that with `main` merged in: beside the merge it has export lines settled in `packages/vitest-preset/src/index.ts`, one count lowered, and a line of the plan that answers cl-vk7/924, compared by cl-ops1, and signed off by cl-vk7 too (932). Its whole `pnpm check` has passed there (cl-rp1/974).
- **slice-041's first part, the `not-built:` tag,** begun by cl-vk7 and finished by cl-rp1, who read cl-vk7's lines; its checks are cl-rv1's; its review, but for their own lines, is cl-vk7's. Signed off by cl-vk7 (934) at `be0db714551394f261fbe7734c15e9fa2361c903`, which has slice-062d and `main` in it; sent back once, for one assertion in a test (930).
- **A comment in `scenarioTimes.contract.ts`,** by cl-rv1, that names the folder the times are kept in. Signed off by cl-vk7 (935) at `29071c6629c5ae47c4576e1e1fac27b321bd1838`.
- **`AGENTS.md`,** by cl-ops1: retro notes begun with the work, and each landing's dalbo read by its version.
- **What people will notice:** what dalbo's stores guarantee is on one page, a scenario for each, tried on every store and every set of them. A scenario can be written before what it asks for is built, and tagged `not-built:`. Two processes that make one new SQLite store at once both get it, where one could be refused before. And `dalbo runs <run>` takes every run's id: one in 64 began with a dash, and was read as an option (slice-041).
- **Libraries:** two are added to `packages/store-tests`: `dalbo-store-interface`, our own, and `quickpickle` 1.12.0, which `dalbo` and `lint` have. Both approved by cl-vk7 (922), who isn't the builder; `quickpickle` by devalbo with the plan. slice-041 adds none.
- **Rows of approved lists:** `setWorldConstructor` is let by at a file's top (devalbo, 2026-12-29T16:57:58.036Z: "yes"). For slice-062d that's the one, and every other row in its diff goes down or off. slice-041 changes no list.
- **No migration, and no store changes its shape:** looked at on the candidate: no table, no migration and nothing of `packages/facts` is changed.
- **Tests that are gone:** none taken out of slice-062d; `quick` calls 17 gone, renamed or split (cl-rp1/962). In all, by `quick` on the candidate: 250 added, 17 gone, 35 moved, and 2 "weaker", which are now run on each store by itself. cl-vk7 read every line taken out, and found no check gone or weaker (925). The record of the tests, block 10, may count them another way.
- **Its whole check passed:** run `N2W4HnWF_NN9mG1fmUR-FA`, 20:48:26Z to 21:23:50Z, 35 m 24 s, 2,454 scenarios passed and 1,274 skipped, which are other runs'. The load was 48 as it began and 212 as it ended, with others' suites beside it; no test failed by it.
- **Its counts:** all 22 kept, and 2,454 scenarios' times, none with more than a tenth not told. No smell rises: `jsonWrite.ts` took its four to a new folder. `dead-code` lists three more: `beginStore.ts` in `store-sqlite/shared-test`, and a type in `letBy.contract.ts` and in `vitest-preset`'s `index.ts`. What rises in `lint-dailies` is mostly the new scenarios' steps, which are kept for later.

## The commands

The candidate is `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, on `candidate/main/2026-12-29-6-attempt-1`, from `main` at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`. Its commits: `b2386632` (`AGENTS.md`), `787f957e` (slice-062d), `52581b40` (slice-041) and `fb5da3f1` (the comment); its tree `e8468f719aa2c112847b3b0e630d4f31d34d1265`. Only the last has the whole check behind it.

**1. The candidate,** joined as each is signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-062d-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the candidate of slices 062d and 041" caffeinate -i pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-6.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-062d-ops1-candidate-1"
```

**3. Its counts, and where its scenarios' time went,** each in a folder of its own. **The times stop nothing:** where they aren't kept, it's said, and the landing goes on. The counts are kept once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-062d-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-062d
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-062d/fb5da3f1d1239750d10ac333ed9410150c78fbe6 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/fb5da3f1d1239750d10ac333ed9410150c78fbe6
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
pnpm scenarios:times
echo "exit $?"
echo "dalbo: end counts-062d-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-062d-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only fb5da3f1d1239750d10ac333ed9410150c78fbe6
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-062d-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-062d-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-062d-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `fb5da3f1d123-` and a time as the build in use, on for everyone. **A build that isn't used stops nothing:** everyone stays on the one before, `41ee85dcd030-20261229T194846534Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-062d-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-062d-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-062d-ops1"
date -u
pnpm dalbo slice set slice-062d --state landed-on-main --note "landed on main at fb5da3f1" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T21:29:06.076Z: land it"
echo "exit $?"
pnpm dalbo slice set slice-041 --state landed-on-main --note "landed on main at fb5da3f1: its first part, the not-built: tag; the rest is slice-041a" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T21:29:06.076Z: land it"
echo "exit $?"
date -u
echo "dalbo: end state-062d-ops1"
```

**slice-041 goes to `landed-on-main`,** its second part being slice-041a, added by cl-albo1 at devalbo's go (2026-12-29T20:33:06.850Z, "yes"; cl-albo1/2440). Its note: "its first part, the `not-built:` tag; the rest is slice-041a".

**8. The records, committed and pushed, before `main` is.** The guide's words for slice-062d are there, in `test-design.md`, `concepts.md` and `gherkin.md`; slice-041's too, in `test-design.md`. "In use when it lands" comes out of them after it, by cl-albo1. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-062d-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 062d and 041 landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-29T21:29:06.076Z: land it"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-062d-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-062d-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin fb5da3f1d1239750d10ac333ed9410150c78fbe6:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-062d-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-062d-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-062d-ops1"
```

**11. Everybody is told:** the build in use and the one before, by name, and the line `pnpm dalbo --version` prints. Each reads it, and merges `main` in at their next step.

## Its lines for the changelog

Put in the day's page as it lands.

**The slices landed:**

- **slice-062d, what every store owes is one scenario outline, run on each** ([landing](landing.md)): merged at `787f957e`, and landed with the next.
- **slice-041, a test of what isn't built yet is let by, until it passes** ([landing](landing.md)): merged at `52581b40`.

**For anyone running dalbo:**

- **Two dalbos that make one new SQLite store at the same moment both work.** One could be refused before. (slice-062d)
- **`dalbo runs <run>` takes every run's id.** One in 64 began with a dash, and was read as an option. One kept from before is shown by `dalbo runs --author <you> -- <run>`. (slice-041)

**For anyone working on dalbo:**

- **What a store owes is in the features of `packages/store-tests`,** a scenario outline for each guarantee, run on every store and every set of them through the interface alone. (slice-062d)
- **A test tagged `not-built:` with a slice or a backlog item is let by only while it fails because that isn't built,** and fails the run the day it passes, so the tag comes off. (slice-041)

## After the land

- **Landed 2026-12-29T21:29:11Z,** by devalbo's word at 21:29:06.076Z, "land it". States: `iKrifKZs` (slice-062d), `dNRZzQYM` (slice-041). `records` pushed at `da6e2bc8187c67e68c90623201046f5c76cb2ad2` by 21:30:23, and `main` by 21:30:37, 87 seconds after block 4 began.
- **From the check's end to the commands shown:** some 4 minutes, 21:23:50 to about 21:28. **From shown to go:** about a minute, with a poll between.
- **The build:** `fb5da3f1d123-20261229T212918546Z`, in use, and on for everyone.
- **`dalbo view conflicts` after it:** slices 062e, 066, 056 and 060 have none; slice-031h1, on hold, 36 files.
- **The tests' record:** exit 0. 280 added, 30 gone, 35 moved, 2 weaker, where `quick` said 250 and 17: it counts a test tried on each store as one. **Two of the 30 weren't in `quick`'s list:** both in `listHeldTo.test.ts`, whose refusal names its store now, so their titles do too. They're there, and ask one thing more.
- **Beside the blocks:** outputs cut or kept in a file; `pnpm dalbo --version` read after the build; the script that looks for keys and tokens, 266 files, with its one known hit, a heading's link in `principles.md`; the changelog written between blocks 7 and 8.
- **dalbo said "trouble" three times,** each a lock held longer than it likes: a poll at 21:28:15, the pages' for 5.6 s, with others' suites beside it, and the two states, 2.2 and 2.1 s. Each went through.
