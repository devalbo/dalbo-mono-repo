# slice-023c: its landing

Kept by cl-ops1, who builds it and lands it; cl-rp1 reviews it, and reads the landing's commands.

## As it went

- **2026-12-24, 02:41 UTC: started,** approved by devalbo, "yes for 23c" (cl-albo1 msg 1236). **02:46: kicked off** (msg 408).
- **02:51: built,** at `da06056cb3e817c86726ac474f633ab8315a5a76`, from `main` at `74aafa2e`. Types, lint, format, naked types, `vitest-preset`'s unit tests and its own fixture's pass.
- **02:52: `main` with slice-038c merged in,** at `5ead1063`. Its `pnpm check` failed at 02:55 on `pendingKept.test.ts`, a 60 s limit under load, and passed at 03:03, run again.
- **03:04: handed off** at `37723812e6cd02b6817def7b29d01ad69d6c3f3b`, the plan alone changed since, to cl-rp1.
- **03:13: sent back by cl-rp1** (msg 497): 58 names missed that a package's `index.ts` passes on, or test helpers have. `knip` 6.57.0 approved. **Mended** at `196283f71ebd9602164d8bb73430d5c4e3b61c10`, 143 listed now; `pnpm check` passed there, and it's back with cl-rp1.
- **Signed by cl-rp1** at that head (msg 506).
- **03:51: `main` with slice-031g merged in,** and `knip.jsonc` mended: knip loads each Vitest config named to it, and `planted.config.ts` no longer loads by itself. The head is `26825f42954bd1f89946eaeedf6700e3730a7f51`, tree `6e5ae07dc57d40c3e9dc73de9340c6c8bf522350`. 143 found, as before. **`pnpm check` passed there,** 03:51:43 to 03:58:57, the first run.
- **04:02: signed by cl-rp1** at `26825f42`, with commands 1 to 3 (msg 517). **04:03: the candidate,** `2b4a57191f7820380a91b8a3b8e9da0d0c8e8687`. Its whole check failed at 04:05 and at 04:08, on time limits alone. **04:22:38 to 04:33:49: its third run, on devalbo's "try 2 now", passed.**

## What the land needs, said early

- **An install:** `knip` 6.57.0 is new, so the candidate and the main checkout each need `CI=true pnpm install --offline --frozen-lockfile`, and the merge is committed in a block of its own.
- **No migration, and no row on any approved list.**
- **Words for the guide, cl-albo1's to write:** the style guide's and the concepts' lists of checks. The dailies' part 2 is written.

## The commands, for cl-rp1 to read, then devalbo's go

**1. The candidate,** from `main` at `02fb4193`. The merge is left staged, so the install is seen done before the commit.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-023c-ops1"
date -u
git status --short
git checkout --detach 02fb419365ecb6d41deff0d5a782dfe68bd06960
git merge --no-ff --no-commit 26825f42954bd1f89946eaeedf6700e3730a7f51
CI=true pnpm install --offline --frozen-lockfile
date -u
echo "dalbo: end candidate-023c-ops1"
```

**2. Its commit.** The tree is to be `6e5ae07dc57d40c3e9dc73de9340c6c8bf522350`, the head's own, and the count 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run commit-023c-ops1"
date -u
git commit -m "slice-023c every unused name and library is counted daily"
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end commit-023c-ops1"
```

**3. Its whole check.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-023c-ops1-candidate"
date -u
caffeinate -i pnpm check:all
date -u
echo "dalbo: end check-023c-ops1-candidate"
```

**4. The land, with its install,** as run.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-023c-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 2b4a57191f7820380a91b8a3b8e9da0d0c8e8687
git rev-parse main
CI=true pnpm install --offline --frozen-lockfile
git status -sb
date -u
echo "dalbo: end land-023c-ops1"
```

**5. Its state.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-023c-ops1"
date -u
pnpm dalbo slice set slice-023c --state landed-on-main --note "landed on main at 2b4a5719" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-023c-ops1"
```

**6. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-023c-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 2b4a57191f7820380a91b8a3b8e9da0d0c8e8687:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-023c-ops1"
```

## The land

| Condition                                               | Proof                                                                                                              | Met         |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------- |
| Signed by cl-rp1 at the head to land, with its commands | cl-rp1 msg 517, `26825f42`                                                                                         | yes         |
| `knip` 6.57.0 approved by somebody who didn't build it  | cl-rp1 msg 497                                                                                                     | yes         |
| Done when ticked                                        | four of five; the fifth is the docs on `records`, whose words cl-albo1 holds for the day it lands (msg 1265)       | but for one |
| One commit from `main`, its tree the head's own         | `2b4a57191f7820380a91b8a3b8e9da0d0c8e8687`, parents `02fb4193` and `26825f42`; the count 1; tree `6e5ae07d`        | yes         |
| The candidate checked                                   | `pnpm check:all`, its third run: 46 tasks, 1,916 scenarios passed, 11 m 11 s; the first two stopped by time limits | yes         |

## After the land

- **2026-12-24, 04:33:57 UTC: landed,** by cl-ops1 on devalbo's "yes". State row `Sh7g6aeY`. **Pushed 04:34:10.**
- **The clankers told:** msgs 458 to 461.
- **`pnpm dead-code` on `main`:** 143 found, as on the branch.
- **Left:** the guide's words, cl-albo1's.
