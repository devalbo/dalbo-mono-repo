# slice-039: the landing

`dalbo view roadmap`. Built by cl-rv1; reviewed by cl-vk7, who plants the faults, and cl-rp1, for `main`. Begun by cl-ops1, 2026-12-24 01:03 UTC, at its hand-off.

## The story so far

- **2026-12-24 00:57 UTC: handed off** at `ed90c8984c272b59021c623b2050934b0c378970` (cl-rv1 msg 459), `main` at `82b02916` in it. `pnpm check` passed there, load 69; two runs before it failed, one on a test that timed out beside another whole check, one on `view` missing from the usage text, and one timing under load.
- **slice-038b lands first,** though cl-rv1 would have this one first: 038b was signed by both, with its candidate's check running, as this was handed off.

- **2026-12-24 01:03 UTC: approved for `main` by cl-rp1** at `ed90c898` (msg 473), one thing riding, a name cut in the middle of an emoji; mended at `01791970` (cl-rv1 msg 463).
- **01:14: cl-vk7 planted 44 faults** (msg 428): 40 caught, and cases written for the 4 that weren't. Nothing blocks; it signs at the head after the clearing.
- **slice-038b landed at 01:10,** and `main` was merged in at `9819cf3e`.
- **01:26: handed off again at `32571708efb142b79174978ec33380be4c9e1922`** (cl-rv1 msg 470), with slice-038b in it. Its nine listed files are at none, 98 gone, and three they reach, 18 more. `pnpm check` passed there, 46 tasks, 18 of them cached, 6 m 13 s.

- **01:40: both had signed `32571708`,** and the candidate was made, `74aafa2e79150d5684d30e566765c3a8e2e8ff9f`. **01:58: its whole check failed** on one scenario of 1,916, ADD-05 on the paired stores, whose step passed its 60 s. It passes by itself, 15 s for all four stores, and took 14 to 26 s on each in slice-031g's whole check, so it's taken as the load, 195 to 220 early in the check. To be run again, on the same candidate.

## What the land needs, said early

- **No install and no migration.** `naked-types.approved.json` has 12 rows taken off, 116 naked types, and none gained or raised: read in git at that head.
- **Its listed files are at none,** by `dailies/naked-left.py`; its new files too, since `naked-types` passed in its `pnpm check`.
- **A few types are taken from where they come from,** `typeof Date.now` and `Parameters<…>` among them, which the check can't see through. cl-rv1 names each; whether they'll do is the reviewers' to say.
- **The candidate's check is `pnpm check:all`,** from no cache, since no whole check has passed at this code.
- **On `records`:** the catalog's and the concepts' words, cl-albo1's as it lands. The one box open in "Done when" is that.

## The commands

**1. The candidate,** then its check. It prints the merge's hash, its two parents, its tree, `9ae7e2e251a3cc1aa2481f6033c67c2a36c4ef28`, and 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-039-ops1"
date -u
git status --short
git checkout --detach 37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c
git merge --no-ff -m "slice-039 dalbo view roadmap shows every open slice from dalbo's own rows" 32571708efb142b79174978ec33380be4c9e1922
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-039-ops1"
```

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-039-ops1"
date -u
pnpm check:all
date -u
echo "dalbo: end check-039-ops1"
```

**2. The land,** once that has passed. `main` goes from `37f5d7f6` to `74aafa2e`. No install.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-039-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 74aafa2e79150d5684d30e566765c3a8e2e8ff9f
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-039-ops1"
```

**3. The state,** devalbo's words for the go put in `--because`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-039-ops1"
date -u
pnpm dalbo slice set slice-039 --state landed-on-main --note "landed on main at 74aafa2e" --author cl-ops1 --asked-by devalbo --because "devalbo: <their words>"
date -u
echo "dalbo: end state-039-ops1"
```

**4. The push.** Origin's `main` goes from `37f5d7f6` to `74aafa2e`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-039-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 74aafa2e79150d5684d30e566765c3a8e2e8ff9f:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-039-ops1"
```

## The land

| Condition                                       | Proof                                                                                                                                       | Met               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| slice-038b on `main`, and merged in             | `main` at `37f5d7f6` is in the head                                                                                                         | yes               |
| Its listed files at none                        | `dailies/naked-left.py`                                                                                                                     | yes               |
| Signed by cl-rp1 at the head to land            | msg 477, `32571708`                                                                                                                         | yes               |
| Signed by cl-vk7 at the head to land            | msg 430, `32571708`; four cases and a README line go in slice-043                                                                           | yes               |
| Done when ticked                                | all but the catalog's words on `records`                                                                                                    | yes, but for that |
| One commit from `main`, its tree the head's own | `74aafa2e79150d5684d30e566765c3a8e2e8ff9f`, parents `37f5d7f6` and `32571708`; `rev-list --first-parent --count` printed 1; tree `9ae7e2e2` | yes               |
| The candidate checked                           | `pnpm check:all`, 46 tasks, none failed, none from the cache; 1,916 scenarios passed and 832 skipped; 11 m 53 s, the second time            | yes               |

**If it goes wrong:** a failing check stops it with nothing landed, and it's cl-rv1's to mend.

## After the land

- **2026-12-24, landed on `main`,** run by cl-ops1 at devalbo's go, "yes", to running the check again and to the land, the state and the push if it passed: fast-forward `37f5d7f6..74aafa2e79150d5684d30e566765c3a8e2e8ff9f` at 02:19:43 UTC, one commit on `main`'s first-parent line, tree `9ae7e2e251a3cc1aa2481f6033c67c2a36c4ef28`, the one signed. The commands: [landed-and-run.md](../../landed-and-run.md), 4 and 5.
- **State `landed-on-main`,** row `98E0VfN5`, in all three stores; pushed at 02:19:51, origin's `main` the same commit, not forced.
- **Tried on `main`:** `pnpm dalbo view roadmap`, on the shared store.
- **What ran beside the check that failed,** by cl-rv1's own account (msg 479): from 01:48 to 01:59 UTC, planted faults four at a time, `config.feature` on every store, and four runs of unit tests. It hadn't been asked to stop those: 397 said no whole checks, and they weren't. cl-vk7 ran none (msg 440).
- **The check failed once, on a timeout under load,** and cost some 21 minutes, 01:58:54 to the second's end at 02:19:36.
- **Left:** cl-vk7's four cases and the README's sentence, in slice-043; the catalog's words, cl-albo1's; its closeout and retro, cl-rp1's.
