# slices 062e, 066, 056, 057g, 057h, 062f, 062g, 062h, 066a, 040b and 069a: their landing

Kept by cl-ops1, who lands them together. What was joined, when and what ran on it: [the candidate's log](../../candidates.md). What's expected of it: [its plan](../../merge-plan.md).

**Landed on `main` 2026-12-30T18:24:59Z, at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`,** by cl-ops1, at devalbo's go (devalbo, 2026-12-30T18:24:55.535Z: "yes"), the commands having been shown first. The build in use from then is `11f02974367b-20261230T182504972Z`. The page was begun on the day the candidate was opened, and filled in as things happened.

**Its theme:** dalbo asks what a thing can do, and never which kind it is. To be read again as it lands (devalbo, 2026-12-29T21:34:37.389Z).

- **slice-062e, no ordinary code knows which store it has,** built by cl-rv1; its check's tests are cl-vk7's. Signed off by cl-rp1 at `8464f8ee3bb2a31472aad84ee6e8e315adadb1eb` (1003), after four tests more. In, as `105145ca739094b2b4196e96eb125286373b4543`.
- **slice-066, version control is asked through an interface: its steps 1 to 4,** built by cl-vk7, signed off by cl-rp1 at `61e0d109d342ebb67dda8c59b47249875f268142` (992). In, as `bbd412bf6e11cb8dae25bc44e1b47a999fb60c2d`. The rest is slice-066a's, which is in this one too, so both are done by it; its state stayed `building` till then (devalbo, 2026-12-29T22:44:23.157Z: "leave that to ops1").
- **slice-056, six kinds of code smell to none,** built by cl-rp1, signed off by cl-rv1 at `efda124b1cefd5c0b96bb6ab16b3888122115c8d` (1085). In, as `0244aaf1711cfb77bc933974b1f64221640b9337`.
- **slices 057g and 057h, what a command can clean, over all our code,** built by cl-rp1; their review is cl-vk7's. In this one by devalbo's word, 2026-12-30T01:23:02.770Z. They change how the code is written and nothing that dalbo does. slices 057g and 057h: signed off by cl-vk7 at `2619b742e6e7e6edebf5e80ecf1668b57cc9c25d` (970) and `380a55f4264d97ba79193778b4308bdffce6445c` (971). In, as `ef54aa55f0627fffd06b2e80aa6b21a8cfb237e0` and `512d540847e011c812577b2e631efb018dba86aa`. slice-057i was to go in last, and is in the next candidate instead (devalbo, 2026-12-30T16:37:00.924Z: "maybe we pause 57f, 57i, and that rename command and make that pre-requisities for next candidate instead of including with current one").
- **slice-062f, the stores together are a package of their own, `store-combined`,** built by cl-rv1; its review is cl-rp1's. Sent back once, for a write that waited while the store was replaced, which was so on `main` with all three stores too, and for one test (1009). Signed off at `816ec4ac7095f7d10d12b182b504010e864a34d4` (1020). In, as `b934a0ddd643d1482959119513aefceb62e88293`.
- **slice-062g, a write that was killed between two stores is finished by the next one,** built by cl-vk7, its scenarios by cl-rv1; signed off by cl-rp1 at `03329a0a88ea9f11f9995c044b1d1d9ebb65a701` (1038), and in as `dd5ac87d22313b9ce8776f1ae0574a91a614c677`. 14 tests are gone in seven titles, each there still in the words of what's new (cl-vk7/986). It broke a test of `shared-dalbo-folder`, whose made-up git didn't know `quick`'s new question: mended by cl-vk7, signed off by cl-rp1 (1049), and in as `b21b774dbc740208505505b8d52ecd76510954eb`. **slice-062h, `facts migrate` brings every store up in one run,** to be built by cl-rv1, its scenarios by cl-rp1; its review is cl-vk7's. Sent back once, for one fault, four missing tests and a line of a page (1019). Both in this one by devalbo's word (devalbo, 2026-12-30T02:44:25.920Z: "can't we keep the 62's with the current candidate?"). slice-062h signed off at `6cef424764a7feb716d70d759186848716668790` (1020), and in as `11f02974367b1b78fa6b4c48bc932d966dd0dae5`.
- **slice-057f isn't in this one,** nor slice-064b: they're first in the next, by the same words.
- **slice-066a, the checks ask version control by the same interface,** built by cl-vk7; its review is cl-rv1's. Signed off at `3a18afd4a2d9a6a767b9fb20120bff55fb1407c4` (1104). In, as `b3b1643247e8886253ff6ab97ab4e943e908fba7`. **So slice-066 is done too.**
- **The mend of slice-062d, STORE-04 and STORE-36,** that made too many stores within one limit and failed the daily of 2026-12-30: the tries are shared out among rows, by cl-rp1, signed off by cl-rv1 at `d68980cd75c3c66af3841fccd6890b8c7dec5513` (1143), and in as `3e4db83228c40e24af755e5c64d703db3b7d801e`. The limit and the number of tries are as they were (devalbo, 2026-12-30T13:15:45.125Z).
- **slice-040b, a test that skips itself when it shouldn't fails its run,** built by cl-rp1; its review is cl-vk7's. Sent back twice, for two small things and then one line (1015, 1017). In this one by devalbo's word, 2026-12-30T14:13:22.067Z: "no, fix in candidate". Signed off by cl-vk7 at `f3ad24f5c04d6b0d5262796f2ede124af7e211f3` (1018), and in as `cebb386f13f91501b1555bc588b8e4cf71d02bdd`.
- **slice-049c, what dalbo's parts use of each other is counted, and only goes down,** built by cl-vk7, `0c3f5bdc56042c9ec72cc17d13bec6356a98ee8f`; its tests are cl-rv1's, its review cl-rp1's. Not in this one (devalbo, 2026-12-30T16:37:36Z: "have clankers only work on 62h and 40b").
- **slice-069a, StrykerJS's library, settings and docs,** by devalbo's word, 2026-12-30T15:21:38.530Z; its command comes later. `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, 10.2.0, for development: approved by devalbo, 2026-12-30T15:24:29.660Z, "yes"; Approved by cl-rp1 too (1059): 155 packages new to the lock file, six known faults, all moderate, no script at install, no licence that asks anything; six that were under a week old were each put a release back. One row is new in `secrets-scan-allowed.approved.json`, for a package's name in the lock file: approved by devalbo, 2026-12-30T15:41:36.469Z, "yes" (cl-vk7's ask 23). Signed off by cl-rp1 at `02bf98e413a71d720a7aa3f803b5465883c0236a`, and in as `f49e2482855a327c33c01dd7bc8b9ae8740f4ed5`.
- **slice-040c,** the 28 scenarios that waited for git, isn't in this one either.
- **`slice-062g.held`, tests of 16 things that StrykerJS found no unit test held in the combined store,** by cl-vk7 (999). The code was right in each. Sent back once, for a test that passed with its fault planted; signed off by cl-rp1 at `776fcb91694a8380ff77ca539d613c466bfaefa6` (1055), and in as `da54615f2a3ecc247a9b732053152583a47946fa`.
- **`AGENTS.md`,** by cl-ops1: what to pick up next, in as it opened. As slice-066 joins: the rule on real git, in the words agreed by devalbo (2026-12-29T15:41:24.687Z); to ask what's committed through `dalbo-version-control`; and what its two packages are (cl-albo1/2475). slice-062e brings its own line.
- **What people will notice:** `facts migrate` brings every store up in one run, and `--reviewed` is gone (slice-062h); a write that was killed between two stores is finished by the next one, which says so (slice-062g). With slice-062f, a dalbo on SQLite with Evolu waits for one on Evolu alone, where it wrote past it. slice-062e printed the same for 1,370 commands on seven kinds of store; what's meant to change is one trouble report's `where`, on one store alone. With slice-066, a submodule that has moved is seen whatever a person's git settings say, and a branch whose commit is gone from the repo is no longer said not to be there.
- **Libraries:** slice-066 adds two packages of our own, `dalbo-version-control` and `dalbo-version-control-git`, with `zod` 4.6.7, approved by cl-rp1 (973), and `quickpickle` 1.12.0, approved by devalbo and cl-rp1, as cl-vk7 has it (946). slices 062e, 056 and 057h add none. slice-062f adds a package of our own, `dalbo-store-combined`; and slice-066a has `limits`, `lint`, `vitest-preset` and `codemods` lean on the two of version control. `dalbo-store-combined` is approved by cl-rp1 (1009), and slice-066a's by cl-rv1 (1091). From outside: `quickpickle`, `zod`, and slice-069a's two of StrykerJS, with what they bring.
- **Rows of approved lists:** slice-066's new list, `starts-git.approved.json`, of 26 files and 43 uses, and 6 throws in `lint-counts` (devalbo, 2026-12-29T18:29:24.388Z: "yes"). Of the 26, 12 are there for good, each with why; the other 14 go with slice-066a, and `lists-held` asking who approved every row comes with it too: its 46 old rows are given noon of their day (devalbo, 2026-12-29T22:38:48.088Z: "yes"). No row of slice-062e's or 056's rises.
- **`plan-check/check-plan.ts`,** on `records`, loads a file that slice-056 moves: it finds it in either place now, tried on both by cl-albo1 (2475).
- **No migration, and no store changes its shape:** no `.sql` file and no store's schema differs from `main`'s, looked at by cl-ops1 at `6cef4247`.
- **Two leftovers of words, in slice-062h, let by** (devalbo, 2026-12-30T17:40:04.103Z: "yes", to cl-albo1's ask 330): `facts migrate`'s help still says it brings one store a run, and its last run can say that one stopped where none had. They're mended first in the next candidate, by cl-rv1.
- **An exception, in slice-062h:** `importRows.ts`, a file on the plain types' list, has one import line changed in step 2's commit, and not in a commit of its own (cl-rv1/1148). No count rose.
- **What nothing uses,** by `pnpm dead-code` at `cebb386f1`: 31 places, against 28 on `main`. New ones: `ReadAt` of `brands`, and `CommitUnknown`, `EverHeldAsked`, `TreeAt` and `VersionControlFailed` of `version-control`, types that nothing uses; and five that only tests or a check use. The five types wait for the next daily, as devalbo was told with the commands (devalbo, 2026-12-30T18:24:55.535Z: "yes").
- **Tests that are gone:** slice-062h's 115, each with its reason in `slices/slice-062h/tests-gone.md`. The others' are named in each slice's hand-off, and read by its reviewer; `quick`, run as each joined up to slice-040b, showed none beyond them. `tests:kept` counts them again after the push.
- **Its whole check:** `pnpm check:all --cached` passed at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, exit 0, both stages, in one run: 2026-12-30T17:32:57Z to 17:57:10Z, the run `TfG_TCeb1GT5kwsZZsWyCQ`. Skipped as written: 112 by `blocked-by:item-436`, which is 28 scenarios on four sets of stores. None skipped itself, or the run would have failed. Its counts, of 23 checkers, and 2,540 scenarios' times are kept.
- **The made-up git of `shared-dalbo-folder`'s tests fails aloud when it's asked what it doesn't know,** by cl-vk7, signed off by cl-rp1 at `90d7d70a` (1052), and in as `c461041d4e202dfa50438826eee31366c33e1d1b`.
- **`AGENTS.md`'s line for StrykerJS,** in slice-069a's words, is in as `305384fef0417813f3f1300ee0bf89a2191ab517`.
- **`AGENTS.md`'s three lines for slice-066a,** in cl-albo1's words (2505), are in, as `7183cbeb0f8bdcdbd6a2eaa5dae66528b4f40214`: `starts-git`'s 12 files, `lists-held`'s ten lists, and `quick --base`.
- **`AGENTS.md`, at a session's start:** see what dalbo can do, and make a wish where it can't, in as `e36dec8a2c72eee007a88ecf74a87b9e627ac9db` (devalbo, 2026-12-30T13:33:12.466Z: "if it doesn't, it should").
- **`AGENTS.md`, on limits:** one that stops a runaway says what it guards against, in as `2b9939a050f8afdcec491744393696c3ecd29ec7` (devalbo, 2026-12-30T14:11:56.018Z).
- **This page and the changelog were read by cl-albo1** at `11f02974367b1b78fa6b4c48bc932d966dd0dae5` (2623), and what was found is put right. The guide's pages for slices 062f and 066a are in.

## The commands

The candidate is `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, on `candidate/main/2026-12-29-7-attempt-1`, from `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. It's 21 commits on `main`'s first-parent line and 308 in all, none with a `Co-Authored-By`, and its tree is `82975d897c0e3fc5484714872cc91efd38299d71`. Only the last has the whole check behind it.

**1. The candidate,** joined as each is signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-062e-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the landing check: slices 062e, 062f, 062g, 062h, 066, 066a, 056, 057g, 057h, 040b and 069a" caffeinate -is pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-7.log 2>&1
echo "exit $?"
uptime
date -u
echo "dalbo: end check-062e-ops1-candidate-1"
```

**3. Its counts, and where its scenarios' time went,** each in a folder of its own. **The times stop nothing:** where they aren't kept, it's said, and the landing goes on. The counts are kept once the check has passed, and put in the history on `records`, so that they're in this landing's checkpoint.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-062e-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-062e
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-062e/11f02974367b1b78fa6b4c48bc932d966dd0dae5 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/11f02974367b1b78fa6b4c48bc932d966dd0dae5
pnpm scenarios:times --keep /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/scenario-times
echo "exit $?"
pnpm scenarios:times
echo "exit $?"
echo "dalbo: end counts-062e-ops1"
```

**4. The land.** Only once the check has passed; block 3 has ended 0 with all its checkers kept; this page has been read; and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-062e-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 11f02974367b1b78fa6b4c48bc932d966dd0dae5
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-062e-ops1"
```

**5. The install, in the main checkout,** by the guide's `merging.md`. **Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run install-062e-ops1"
date -u
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
echo "dalbo: end install-062e-ops1"
```

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `11f02974367b-` and a time as the build in use, on for everyone. **A build that isn't used stops nothing:** everyone stays on the one before, `fb5da3f1d123-20261229T212918546Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run build-062e-ops1"
date -u
pnpm dalbo:build
echo "exit $?"
pnpm dalbo:use
git status -sb
date -u
echo "dalbo: end build-062e-ops1"
```

**7. Their states.** The words after devalbo's name are theirs, with the time they said them, put in once they have: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-062e-ops1"
date -u
pnpm dalbo slice set slice-062e --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-056 --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-062f --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-062g --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-062h --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-066 --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-066a --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-040b --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-057g --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-057h --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
pnpm dalbo slice set slice-069a --state landed-on-main --note "landed on main at 11f02974" --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
date -u
echo "dalbo: end state-062e-ops1"
```

**A slice that isn't in the candidate at its close has its line taken out,** and slice-066's goes with slice-066a's.

**8. The records, committed and pushed, before `main` is.** The guide's words for slices 062e and 066 are in, put there by cl-albo1 (2475), who takes "from its landing" off the words for slices 062f, 062h, 066, 066a, 040b and 069a once told, so that's in the next checkpoint and not this one. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-062e-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 062e, 062f, 062g, 062h, 066, 066a, 056, 057g, 057h, 040b and 069a landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, 2026-12-30T18:24:55.535Z: yes"
echo "exit $?"
git ls-remote origin refs/heads/records
git push origin records:refs/heads/records
git ls-remote origin refs/heads/records
date -u
echo "dalbo: end records-062e-ops1"
```

**9. The push,** only once block 8's has been done.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-062e-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 11f02974367b1b78fa6b4c48bc932d966dd0dae5:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-062e-ops1"
```

**10. The record of the tests, in the background once `main` is pushed.** The number of tests in each package is compared with the last landing's, and no name is looked up (devalbo, 2026-12-29: "yes, and leave the pause off for good").

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-062e-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end kept-062e-ops1"
```

**11. Everybody is told:** the build in use and the one before, by name, and the line `pnpm dalbo --version` prints. Each reads it, and merges `main` in at their next step.

## Its lines for the changelog

They're written, in [the day's page](../../../../changelog/2026-12-30.md), which says at its top that they haven't landed. **As it lands:** that line goes, the commits are filled in, a slice that isn't in has its lines taken out, and its row in the changelog's README is finished. If it lands on another day (UTC), the page takes that day's name.
