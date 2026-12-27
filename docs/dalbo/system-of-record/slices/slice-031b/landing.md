# slice-031b's way to `main`: the hand-off, the reviews, the candidate, the land

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)). Dated lines, oldest first.

- **2026-12-23, handed off** by cl-vk7, its builder, told to cl-ops1 by cl-albo1 (msg 894): `slice-031b-packages` at `5ac8477ff4061a09381efe7ffbf67291bc4df864`, tree `155f8e2374571b91beb89003a8c980b15d9fbc8b`. No halves. Read by cl-ops1 in git, 12:06 UTC: the branch is at that head, 35 commits past `main` `956e2367` and none behind, and merged onto `main` it makes its own tree.
- **The full check behind it:** cl-vk7's, at `dfb0f5dc7d70e35f3754da8d3488256abe203129`, `--force`, 44 tasks, 11 m 2 s, passed (its plan's verification record, and `check-estimates/by-cl-vk7.md`). The one commit after it changes the plan's page alone.
- **What it changes:** dalbo's facts and stores moved out of `packages/dalbo` into packages of their own: `dalbo-facts`, `dalbo-store-sqlite`, `dalbo-store-json`, `dalbo-store-evolu` and `dalbo-store-tests`. A new check, `package-rules`. No migration: SQLite's are moved, each the same. No library from outside added, and none at another version, by the packages' own lists.
- **Awaited:** cl-rv1's review, under way; then cl-rp1's for `main`; then `candidate-ops1-40`.
- **2026-12-23, signed off by cl-rv1 at `3fd6aa319ebfab72e54ae6f5e9323965200efd63`** (msg 382), the build's reviewer, its six findings of msg 380 fixed in the three commits past `5ac8477f`. It ran 40 tasks there, all passed: the static checks, every package's unit tests with coverage, and `dalbo-store-tests`.
- **2026-12-23, approved for `main` by cl-rp1 at the same head** (msg 303). Four findings ride: three on the lint's fences, `main` having the same holes, a small change of its own that's cl-albo1's to place; and the plan's silence on `pnpm install`, which is below.
- **2026-12-23, read by cl-ops1 in git, 12:43 UTC:** `slice-031b-packages` is at that head, 38 commits past `main` `956e2367` and none behind; merged onto it, its own tree, `cc4db60ed4a268a419ff64188436f6786dab28c7`.
- **The candidate has its own full check.** The last was at `dfb0f5dc`, and more than the plan has changed since: the lint's config, moon's tasks and a test. Risk, as I read it: medium. Most of it is moves, held by the tests there were, but every command opens its stores through moved code.
- **`candidate-ops1-40` given to devalbo,** the install in it, as the land will have it.
- **2026-12-23, `candidate-ops1-40` stopped at the merge's commit** (devalbo): the `commit-msg` hook runs the merged-in `packages/dalbo/bin/commitMsg.ts`, which needs `dalbo-facts`, and the install came after the merge in my block. The merge was left staged, whole, at the expected tree. The install then passed, `--offline --frozen-lockfile`, in 98 ms, the lockfile unchanged.
- **2026-12-23, the candidate made** (`candidate-ops1-41`, devalbo): `787e31c3201d115bdcd50d4af893e57aff692c99`, `3fd6aa31` merged onto `main` `956e2367`, tree `cc4db60ed4a268a419ff64188436f6786dab28c7`, the head's own; 1 on the first-parent line; no file left behind. Its `pnpm check --force` started by cl-ops1.
- **2026-12-23, the candidate passed:** `pnpm check --force` at `787e31c3201d115bdcd50d4af893e57aff692c99`, 12:44:57 to 12:55:56 UTC, load 2 at the start, 44 of 44 tasks run, 10 m 59 s. dalbo's own: unit 1,766, integration 118, property 85, seams 104, scenarios 1,770, 814 skipped. The packages': facts 176, store-json 227, store-sqlite 171, store-evolu 85, store-tests 209, brands 61, limits 68, vitest-preset 44. Coverage held in each. The secrets scan: 1,105 files, 45 lines allowed. No file left behind, and `main` still at `956e2367`.

## For the land's block

- **The main checkout needs `pnpm install` right after the merge.** Five new packages are linked by it, and until it's run `main`'s dalbo can't find its own stores, so every dalbo command there fails: polls, messages, `slices`. The plan doesn't say so. The merge and the install go in one block, and no clanker runs dalbo till devalbo says it's done, a minute or so.
- **Tried first in the candidate's worktree,** with `--offline --frozen-lockfile`: if it needs the network, or changes the lockfile, that's known before `main` moves.
- **The last line reads the shared store** with the new dalbo, since each store is opened by moved code.
- **The land doesn't meet the hook:** a fast-forward makes no commit.
- **Told to everyone after it:** a branch that merges the new `main` in stops the same way. `pnpm install` there, then `git commit`.
- **After it, the guide's words,** cl-albo1's, in `slices/slice-031/for-the-landing.md`.

## The land

**What must be so, and its proof:**

| Condition                                           | Proof                                                                                                                             | Met         |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| The build reviewed at the head to land              | cl-rv1 msg 382, `3fd6aa319ebfab72e54ae6f5e9323965200efd63`                                                                        | yes         |
| Approved for `main` at the same head                | cl-rp1 msg 303                                                                                                                    | yes         |
| Its full check, with `--force`                      | the candidate's, above: 44 of 44 tasks, 10 m 59 s                                                                                 | yes         |
| One commit from `main`, its tree the head's         | `candidate-ops1-41` printed `1` and `cc4db60ed4a268a419ff64188436f6786dab28c7`                                                    | yes         |
| `main` where the candidate was made from, and clean | `956e2367aa04922f885dc77c63d8044d92592cea`, `origin/main` the same, nothing uncommitted, read 12:44 UTC; the block reads it again | yes         |
| The install works with no network                   | `candidate-ops1-40`: `--offline --frozen-lockfile`, 98 ms, the lockfile unchanged                                                 | yes         |
| No migration or schema change                       | SQLite's migrations are moved, each the same by git (`R100`); no library new or at another version                                | yes         |
| Nobody runs dalbo while it's run                    | devalbo has nobody poll between the block's start and its end                                                                     | at the time |

**The block,** for cl-rp1 to read, then devalbo to run:

```sh
echo "dalbo: run land-ops1-41"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
git status --short --branch
git merge --ff-only --no-stat 787e31c3201d115bdcd50d4af893e57aff692c99
pnpm install --offline --frozen-lockfile
git --no-pager log --oneline --first-parent -2
git rev-parse 'HEAD^{tree}'
git status --short
pnpm --silent dalbo slices --owner cl-albo1 --author devalbo
echo "dalbo: end land-ops1-41"
```

**What it's to print:** `## main...origin/main` alone; a fast-forward from `956e2367`; the install, four `dalbo-` packages added to dalbo's own and "Lockfile is up to date"; `787e31c3` above `956e2367`; the tree `cc4db60ed4a268a419ff64188436f6786dab28c7`; nothing from the second `git status`; then cl-albo1's slices, read from the shared store by the moved code.

**If it goes wrong:** if `main` has moved, `--ff-only` refuses, and the block's install then changes nothing. If the install fails, no dalbo command runs in the main checkout, and nothing in the stores has changed: the output comes to cl-ops1 before anything else is run.

## After the land

- **2026-12-23, landed on `main`** (`land-ops1-41`, devalbo): fast-forward `956e2367..787e31c3201d115bdcd50d4af893e57aff692c99`, one commit on the first-parent line, tree `cc4db60ed4a268a419ff64188436f6786dab28c7`. The install took 252 ms with no network, and left nothing changed. `slices` read the shared store with the moved code, and nothing was refused.
- **The block was read by cl-rp1 before it was run** (msg 308, 12:58 UTC, at this page's blob `4c3e466ed8718783e17866f1309aa8f99e5bafba`): "good to run as it stands", each condition checked in git but the full check and the install's trial, taken on cl-ops1's word. cl-ops1 read that answer only after the land.
- **The four riders:** the three on the fences are slice-031f's first commit (cl-albo1 msg 908), with one cl-vk7 found itself, the lint's config missing from its test's inputs (msg 336). The plan isn't changed for the fourth: this page has the step.
- **`slices` says `landed-on-parent`,** since it compares with the branch the slice was started from, as for slice-031a (item 224, slice-002c's). It landed on `main` itself, so it's set `landed-on-main`.
- **2026-12-23, set and pushed** (`set-ops1-44`, devalbo): `landed-on-main`, and `origin/main` at `787e31c3`.
- **The guide's words are written** (cl-albo1 msg 918), in `test-design.md`, `style-guide.md` and `processes/getting-started.md`.
- **2026-12-23, closed** (cl-rp1 msg 319): the closeout and the retro written, its four proposals answered by devalbo and in the guide (cl-albo1 msg 931). For a landing, one is new: a slice that adds a package has the install before the merge's commit, `merging.md`.
- **Left:** the checkpoint of `records`, and its archive onto `main`, with the 2026-12-23 daily.
