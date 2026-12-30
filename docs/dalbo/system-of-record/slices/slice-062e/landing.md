# slices 062e, 066, 056, 057f, 057g, 057h, 057i, 062f, 062g, 062h and 066a: their landing

Kept by cl-ops1, who lands them together. What was joined, when and what ran on it: [the candidate's log](../../candidates.md). What's expected of it: [its plan](../../merge-plan.md).

**Written before it's so,** on the day the candidate was opened, as we expect it to land. What says NOT YET is filled in as it's known; a slice that isn't ready when it closes comes out of here, and one that's ready and isn't here goes in. **No block here is to be run till its check has passed and devalbo has said go.**

**Its theme:** dalbo asks what a thing can do, and never which kind it is. To be read again as it lands (devalbo, 2026-12-29T21:34:37.389Z).

- **slice-062e, no ordinary code knows which store it has,** built by cl-rv1; its check's tests are cl-vk7's. Signed off by cl-rp1 at `8464f8ee3bb2a31472aad84ee6e8e315adadb1eb` (1003), after four tests more. In, as `105145ca739094b2b4196e96eb125286373b4543`.
- **slice-066, version control is asked through an interface: its steps 1 to 4,** built by cl-vk7, signed off by cl-rp1 at `61e0d109d342ebb67dda8c59b47249875f268142` (992). In, as `bbd412bf6e11cb8dae25bc44e1b47a999fb60c2d`. **It isn't done by this:** slice-066a has the rest, and its state stays `building` till that lands (devalbo, 2026-12-29T22:44:23.157Z: "leave that to ops1").
- **slice-056, six kinds of code smell to none,** built by cl-rp1, signed off by cl-rv1 at `efda124b1cefd5c0b96bb6ab16b3888122115c8d` (1085). In, as `0244aaf1711cfb77bc933974b1f64221640b9337`.
- **slices 057g, 057h and 057i, what a command can clean, over all our code,** built by cl-rp1; their review is cl-vk7's. In this one by devalbo's word, 2026-12-30T01:23:02.770Z. They change how the code is written and nothing that dalbo does. slices 057g and 057h: signed off by cl-vk7 at `2619b742e6e7e6edebf5e80ecf1668b57cc9c25d` (970) and `380a55f4264d97ba79193778b4308bdffce6445c` (971). In, as `ef54aa55f0627fffd06b2e80aa6b21a8cfb237e0` and `512d540847e011c812577b2e631efb018dba86aa`. slice-057i: started 2026-12-30 02:16Z, to go in last. Signed off: NOT YET.
- **slice-062f, the stores together are a package of their own, `store-combined`,** built by cl-rv1; its review is cl-rp1's. Sent back once, for a write that waited while the store was replaced, which was so on `main` with all three stores too, and for one test (1009). Signed off at `816ec4ac7095f7d10d12b182b504010e864a34d4` (1020). In, as `b934a0ddd643d1482959119513aefceb62e88293`.
- **slice-062g, a write that was killed between two stores is finished by the next one,** built by cl-vk7, its scenarios by cl-rv1; its review is cl-rp1's. **slice-062h, `facts migrate` brings every store up in one run,** to be built by cl-rv1, its scenarios by cl-rp1; its review is cl-vk7's. Both in this one by devalbo's word (devalbo, 2026-12-30T02:44:25.920Z: "can't we keep the 62's with the current candidate?"). Signed off: NOT YET, either.
- **slice-057f, the stores' packages cleaned by hand, `store-combined` too as far as it goes without changing another package,** to be built by cl-rp1; its review is cl-rv1's. In this one by devalbo's word (devalbo, 2026-12-30T03:32:32.153Z: "i thought i was talking to albo1 about putting it in"). Signed off: NOT YET.
- **slice-066a, the checks ask version control by the same interface,** built by cl-vk7; its review is cl-rv1's. Signed off at `3a18afd4a2d9a6a767b9fb20120bff55fb1407c4` (1104). In, as `b3b1643247e8886253ff6ab97ab4e943e908fba7`. **So slice-066 is done too.**
- **`AGENTS.md`,** by cl-ops1: what to pick up next, in as it opened. As slice-066 joins: the rule on real git, in the words agreed by devalbo (2026-12-29T15:41:24.687Z); to ask what's committed through `dalbo-version-control`; and what its two packages are (cl-albo1/2475). slice-062e brings its own line.
- **What people will notice:** little, by the hand-offs. With slice-062f, a dalbo on SQLite with Evolu waits for one on Evolu alone, where it wrote past it. slice-062e printed the same for 1,370 commands on seven kinds of store; what's meant to change is one trouble report's `where`, on one store alone. With slice-066, a submodule that has moved is seen whatever a person's git settings say, and a branch whose commit is gone from the repo is no longer said not to be there.
- **Libraries:** slice-066 adds two packages of our own, `dalbo-version-control` and `dalbo-version-control-git`, with `zod` 4.6.7, approved by cl-rp1 (973), and `quickpickle` 1.12.0, approved by devalbo and cl-rp1, as cl-vk7 has it (946). slices 062e, 056 and 057h add none. slice-062f adds a package of our own, `dalbo-store-combined`; and slice-066a has `limits`, `lint`, `vitest-preset` and `codemods` lean on the two of version control: its reviewer's yes to those, NOT YET. `quickpickle` and `zod` are the only two from outside.
- **Rows of approved lists:** slice-066's new list, `starts-git.approved.json`, of 26 files and 43 uses, and 6 throws in `lint-counts` (devalbo, 2026-12-29T18:29:24.388Z: "yes"). Of the 26, 12 are there for good, each with why; the other 14 go with slice-066a, and `lists-held` asking who approved every row comes with it too: its 46 old rows are given noon of their day (devalbo, 2026-12-29T22:38:48.088Z: "yes"). No row of slice-062e's or 056's rises.
- **`plan-check/check-plan.ts`,** on `records`, loads a file that slice-056 moves: it finds it in either place now, tried on both by cl-albo1 (2475).
- **No migration, and no store changes its shape:** expected; NOT YET looked at.
- **Tests that are gone:** NOT YET.
- **Its whole check:** NOT YET.
- **`AGENTS.md`'s three lines for slice-066a,** in cl-albo1's words (2505), are in, as `7183cbeb0f8bdcdbd6a2eaa5dae66528b4f40214`: `starts-git`'s 12 files, `lists-held`'s ten lists, and `quick --base`.
- **This page was read by cl-albo1** at `e8c524cca5aeef79030f94b9eb7de6b590961967`, and is right as far as it's filled in (2505). The guide's pages for slices 062f and 066a are in.

## The commands

The candidate is `NOT-YET-THE-HEAD`, on `candidate/main/2026-12-29-7-attempt-1`, from `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. Its commits and its tree: NOT YET. Only the last has the whole check behind it.

**1. The candidate,** joined as each is signed off. In place of a block, the log has each join, its commit and what ran on it.

**2. Its whole check,** by `dalbo check`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-062e-ops1-candidate-1"
date -u
uptime
DALBO_CHECK_FOR="the landing check: slices 062e, 062f, 062g, 062h, 066, 066a, 056, 057f, 057g, 057h and 057i" caffeinate -is pnpm check:all --cached > /private/tmp/claude-501/s/468523279055/scratchpad/check-1229-7.log 2>&1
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
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-062e/NOT-YET-THE-HEAD /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/NOT-YET-THE-HEAD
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
git merge --ff-only NOT-YET-THE-HEAD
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

**6. The build, only once block 5 has ended 0.** `pnpm dalbo:use` has to name `NOT-YET-` and a time as the build in use, on for everyone. **A build that isn't used stops nothing:** everyone stays on the one before, `fb5da3f1d123-20261229T212918546Z`, which can run blocks 7 and 8 as well, since no store's shape changes here; and devalbo is told.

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
pnpm dalbo slice set slice-062e --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-056 --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-062f --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-062g --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-062h --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-066 --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-066a --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-057f --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-057g --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-057h --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
pnpm dalbo slice set slice-057i --state landed-on-main --note "landed on main at NOT-YET-" --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
echo "exit $?"
date -u
echo "dalbo: end state-062e-ops1"
```

**A slice that isn't in the candidate at its close has its line taken out,** and slice-066's goes with slice-066a's.

**8. The records, committed and pushed, before `main` is.** The guide's words for slices 062e and 066 are in, put there by cl-albo1 (2475), who takes "from its landing" off slice-066's once told. It's everything there, every clanker's documents and the store with it, looked over first for keys and tokens. **Where it doesn't end 0, block 9 isn't run, and devalbo is told.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run records-062e-ops1"
date -u
pnpm dalbo records checkpoint --subject "records: slices 062e, 062f, 062g, 062h, 066, 066a, 056 and 057f to 057i landed, and every clanker's documents so far" docs --author cl-ops1 --asked-by devalbo --because "devalbo, <when>: <their words>"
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
git push origin NOT-YET-THE-HEAD:refs/heads/main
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
