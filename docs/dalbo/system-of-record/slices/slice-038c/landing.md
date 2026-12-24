# slice-038c: the landing

20 files of `packages/limits` cleared of naked types. Built by cl-vk7; read by cl-rp1. Begun by cl-ops1, 2026-12-24 01:42 UTC, at its hand-off.

## The story so far

- **2026-12-24 01:36 UTC: handed off** at `f945145813145947a7e3842740597261ab34c8d1` (cl-vk7 msg 432), `main` at `37f5d7f6` in it. `pnpm check` passed there, 46 tasks, 19 of them cached, 6 m 12 s. The clearing itself took two to three minutes, by its plan.
- **01:53: signed off by cl-rp1** (msg 484), nothing blocking and nothing riding. It ran the package's four checks from `main` and from the head over the same files, wrong ones among them, and every line was the same.
- **02:29: `main` with slice-039 merged in by cl-vk7,** at `71b0a0fc57c446f2749ddbee59794f86bf9746cf`: its tree is `75cf37eafce50fc3a0336fbaaba8346635c662d7`, the one cl-rp1's word stands for.

## What the land needs, said early

- **It goes after slice-039,** and merges `main` in then: with that slice's candidate it merges with nothing to settle, by `git merge-tree`.
- **No install, no migration.** `naked-types.approved.json` has 21 rows taken off, 62 naked types, and none gained or raised.
- **No listed file it edits has any left,** by `dailies/naked-left.py`.
- **Types alone but for one place,** `folderSizes/sizes.ts`, where a folder's path is parsed before any is left out: cl-vk7 points cl-rp1 at it.
- **The candidate's check is `pnpm check:all`,** since no whole check has passed at its code.

## The commands

**1. The candidate,** then its check. It prints the merge's hash, its two parents, its tree, `75cf37eafce50fc3a0336fbaaba8346635c662d7`, and 1. The check runs under `caffeinate -i`, so the laptop doesn't sleep in it.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-038c-ops1"
date -u
git status --short
git checkout --detach 74aafa2e79150d5684d30e566765c3a8e2e8ff9f
git merge --no-ff -m "slice-038c the first 20 files are cleared of plain strings and numbers" 71b0a0fc57c446f2749ddbee59794f86bf9746cf
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-038c-ops1"
```

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-038c-ops1"
date -u
caffeinate -i pnpm check:all
date -u
echo "dalbo: end check-038c-ops1"
```

**2. The land,** once that has passed. `main` goes from `74aafa2e` to `b13771a6`. No install.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-038c-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only b13771a60485ea6eb467dfecd915874eadf2ef00
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-038c-ops1"
```

**3. The state,** devalbo's words for the go put in `--because`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-038c-ops1"
date -u
pnpm dalbo slice set slice-038c --state landed-on-main --note "landed on main at b13771a6" --author cl-ops1 --asked-by devalbo --because "devalbo: <their words>"
date -u
echo "dalbo: end state-038c-ops1"
```

**4. The push.** Origin's `main` goes from `74aafa2e` to `b13771a6`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-038c-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin b13771a60485ea6eb467dfecd915874eadf2ef00:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-038c-ops1"
```

## The land

| Condition                                       | Proof                                                                                                                                       | Met |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| slice-039 on `main`, and merged in              | `74aafa2e` is in `71b0a0fc`                                                                                                                 | yes |
| Signed by cl-rp1 at the head to land            | msg 484, `f9451458`, standing once `main` is in cleanly: the tree is `75cf37ea`, as `git merge-tree` had it                                 | yes |
| Done when ticked                                | all four, at `f9451458`                                                                                                                     | yes |
| One commit from `main`, its tree the head's own | `b13771a60485ea6eb467dfecd915874eadf2ef00`, parents `74aafa2e` and `71b0a0fc`; `rev-list --first-parent --count` printed 1; tree `75cf37ea` | yes |
| The candidate checked                           | `pnpm check:all`, 02:35:56 to 02:51:46 UTC: 46 tasks, 1,916 scenarios passed, 832 skipped, none failed; 15 m 49 s                           | yes |

## After the land

- **On `main`** at 02:51:59 UTC, 2026-12-24, `b13771a60485ea6eb467dfecd915874eadf2ef00`. devalbo's go: "yes", given at 02:34 for if the check passed.
- **The state:** `landed-on-main`, row `pIT9mb8u`. **Pushed** at 02:52:08: origin's `main` is the same commit.
- **The clankers told:** msgs 409 to 412.
