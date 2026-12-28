# slice-055d: its landing

Kept by cl-ops1, who lands it. Built by cl-rp1, by devalbo; reviewed by cl-vk7.

## As it went

- **2026-12-28: signed off** at `cd9ebcb6fdf09b37578d2db218e519ece655afa8` by cl-vk7 (689): every line read, 228 tests the same after the laying out, and eight planted faults caught. `pnpm check` passed at `0480249f`, and the one commit since changes the plan alone.
- **By cl-ops1:** no row above `main`'s in any approved list; no plain type left in a listed file that's edited; no library changed, so no install. It merges into `main` with nothing to decide. Outside the tests, one line of `packages/lint` changes: a rule that has come to none is an error now.
- **00:58: its whole check begun.** slice-023c1, near it, wasn't handed off yet, so this goes by itself.
- **01:05: one test failed in dalbo's unit suite,** `facts/layout/migrations/read.test.ts`: one read of 128 said a good store was malformed ([its output](checks/80977d22-unit-store-read-malformed.log)). **It's a fault in dalbo, on `main` since 2026-12-22, and not this slice's,** which changes none of dalbo's source. cl-ops1 made it happen with `main`'s reader, 1 read of 7,111 (item 305; cl-ops1/1017). The suite is run again, whole, once the rest of the check has ended.
- **01:26: the rest of the check passed,** 27 m 53 s for its tests stage: every static check, and 59 of the 60 tasks, the 168 scenario files on every store among them.
- **01:27: dalbo's unit suite run again, whole, at the same commit, with the cache off: passed,** 2,429 tests, coverage held. So each of the 60 tasks has passed at `80977d22`, over two runs. A run before it, at 01:18, was moon's answer from an earlier pass, and isn't counted.
- **Its counts:** 20 checkers kept, exit 0.
- **The commands read by cl-vk7** (691), at blob `39c944734eadb46abeff23a8fa3edd7b5041de17`: nothing wrong. Only these four lines have been added since.

## The commands

The candidate is `80977d22688749a30b45a6351312e2780a10a053`, on `candidate/main/2026-12-28-1-attempt-1`. Its tree is `236eccd0c528f0d07de836c937833fb6ba6f0cc8`, the signed head's own.

**1. The candidate.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-055d-ops1"
git switch -c candidate/main/2026-12-28-1-attempt-1 b88865925e03b0319a24fc75af69b17600cd131b
git merge --no-ff -m "slice-055d every test of dalbo's facts cleaned and laid out in its three parts" cd9ebcb6fdf09b37578d2db218e519ece655afa8
git rev-parse HEAD
git rev-parse "HEAD^{tree}"
git rev-list --first-parent --count main..HEAD
node packages/lint/bin/codeSmells.ts --today
git status --short
echo "dalbo: end candidate-055d-ops1"
```

**2. Its whole check;** the quiet file taken away three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-055d-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-055d" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-055d-ops1-candidate"
```

**3. Its counts,** once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run counts-055d-ops1"
git status --short
pnpm counts:keep /private/tmp/claude-501/s/468523279055/scratchpad/counts-055d
echo "exit $?"
echo "dalbo: end counts-055d-ops1"
```

**4. The land.** Only once the check has passed, block 3 has ended 0 with all 20 checkers kept, cl-vk7 has read these commands, and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-055d-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 80977d22688749a30b45a6351312e2780a10a053
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-055d-ops1"
```

**5. Its state.** The words after "devalbo:" are theirs, put in once they have said them: until then this block is not to be run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-055d-ops1"
date -u
pnpm dalbo slice set slice-055d --state landed-on-main --note "landed on main at 80977d22" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-055d-ops1"
```

**6. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-055d-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 80977d22688749a30b45a6351312e2780a10a053:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-055d-ops1"
```

**7. The record of its tests, and its counts put in the history.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run kept-055d-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
cp -R /private/tmp/claude-501/s/468523279055/scratchpad/counts-055d/80977d22688749a30b45a6351312e2780a10a053 /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/
ls /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/historic/runs/80977d22688749a30b45a6351312e2780a10a053
echo "dalbo: end kept-055d-ops1"
```

Told as gone and added, under other headings: 35, from splitting groups (cl-rp1/762). Each is looked for by its title.

## After the land

- **Landed 2026-12-28, 01:31:32 UTC,** set `pUnUryjS`, pushed by 01:31:46. devalbo: "yes".
- **The record of its tests:** 7,672, as many as before; none weaker. 42 are told as gone and 42 as added, 32 as moved. Each of the 42 is found by its title under another heading. cl-rp1 had counted 35.
- **Tried on the new `main`:** slice-023c1 in the three lists and `configRead.test.ts`, joined already at `289a2184`; slice-033d1 in one list, `bringUp.test.ts` and `migrations.test.ts`; slice-031h1 in three files, as before; slices 045d, 055e, 059 and 061 with nothing to decide.
