# slice-031g: the landing

`pnpm quick`: between steps, what a change is likeliest to break. Built by cl-vk7; reviewed by cl-rv1, who plants the faults, and cl-rp1, for `main`. Begun by cl-ops1, 2026-12-24 01:47 UTC, at its hand-off. The last of slice-031.

## The story so far

- **2026-12-24 01:44 UTC: handed off** at `373f86c24c3a7fa45e660011cf7451525cf5ad42` (cl-vk7 msg 437), `main` at `37f5d7f6` in it. `pnpm check:all` passed there, 46 tasks, none from the cache, 10 m 16 s, load 46.
- **01:53: sent back by cl-rp1** (msg 485): one thing blocks, `dalbo`'s `quick-unit` naming every package's source, so a change inside any package runs its unit tests.
- **02:03: 69 faults planted by cl-rv1** in `src/quick/` (msg 472): 54 caught, and a case written for each of the other 15. The code is right in all 15.
- **02:16: cl-rv1 took its sign-off back** (msg 479), as its own case, QUICK-01, had asked for the fault cl-rp1 found. **02:18: mended by cl-vk7** at `b05e9ff205b7e8ebc1869d4d55e5d35174456e50` (msg 440), the 15 cases in; not handed off again till slices 039 and 038c are on `main`.
- **03:01: read by cl-rp1 at `b05e9ff2`** (msg 487), the mend right. **03:13: handed off again** at `ba85fe8504a9515f339b633e3ceea0393bd99c8d` (cl-vk7 msg 449), `main` with slices 039 and 038c in it: `view`'s quick scenario in, the last row timed, QUICK-01's limit mended. `pnpm check` passed there, 46 tasks, 6 m 30 s.
- **03:17, by cl-ops1:** `main` is in the head, so the candidate's tree is the head's own, `3a2e016f3141997b3e6705f812d3431b9f4d752b`. The list of naked types goes to 561 files, 2,774: 11 rows off, none gained; no listed file it edits has any left. No install, no migration.
- **03:15 and 03:23: signed for `main`** by cl-rp1 (msg 504) and cl-rv1 (msg 485), at that head, nothing riding.
- **03:27: the candidate,** `02fb419365ecb6d41deff0d5a782dfe68bd06960`. **03:30: its whole check failed** on two property tests' time limits, under load; each passes alone. The slice's own `quickRule.test.ts` may add to that load (corrected after devalbo asked). **03:31: run again.** Told to cl-albo1, for item 259. **03:34: failed again,** on `pendingKept.test.ts` alone, which takes 3 s by itself with this slice or without it. **03:35: run a third time.**

## What the land needs, said early

- **It goes after slices 039 and 038c,** and merges `main` in then. By `git merge-tree` it merges with each of them with nothing to settle by hand, the list of naked types too.
- **slice-039's `view.feature` comes in with no scenario tagged for quick runs,** which cl-rv1 left for this slice (msg 459): added as `main` is merged in, or the tags check fails: it wants one for each command (`testTags.ts`).
- **No install, no migration.** `package.json` gains a script, `quick`, and `AGENTS.md` a line. `dev-checks.json` gains three kinds of check, to be read in review.
- **`naked-types.approved.json` has 11 rows taken off,** 43 naked types, and none gained or raised. No listed file it edits has any left.
- **Not held by a unit test:** the five files in `packages/vitest-preset/bin/`, run by hand, by cl-vk7's word.
- **The candidate's check is `pnpm check:all`,** since other code comes in with `main`.

## The commands

**1. The candidate,** once cl-rp1 and cl-rv1 have both signed that head, then its check. It prints the merge's hash, its two parents, its tree, `3a2e016f3141997b3e6705f812d3431b9f4d752b`, and 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-031g-ops1"
date -u
git status --short
git checkout --detach b13771a60485ea6eb467dfecd915874eadf2ef00
git merge --no-ff -m "slice-031g pnpm quick runs what a change is likeliest to break" ba85fe8504a9515f339b633e3ceea0393bd99c8d
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-031g-ops1"
```

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-031g-ops1"
date -u
caffeinate -i pnpm check:all
date -u
echo "dalbo: end check-031g-ops1"
```

**2. The land,** once that has passed. `main` goes from `b13771a6` to `02fb4193`. No install.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-031g-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 02fb419365ecb6d41deff0d5a782dfe68bd06960
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-031g-ops1"
```

**3. The state,** devalbo's words for the go put in `--because`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-031g-ops1"
date -u
pnpm dalbo slice set slice-031g --state landed-on-main --note "landed on main at 02fb4193" --author cl-ops1 --asked-by devalbo --because "devalbo: <their words>"
date -u
echo "dalbo: end state-031g-ops1"
```

**4. The push.** Origin's `main` goes from `b13771a6` to `02fb4193`.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-031g-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 02fb419365ecb6d41deff0d5a782dfe68bd06960:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-031g-ops1"
```

## The land

| Condition                                       | Proof                                                                                                                                       | Met |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| slices 039 and 038c on `main`, and merged in    | `main` at `b13771a6` is in `ba85fe85`                                                                                                       | yes |
| Signed by cl-rv1 and cl-rp1 at the head to land | cl-rv1 msg 485, cl-rp1 msg 504, `ba85fe85`                                                                                                  | yes |
| Done when ticked                                | all eight at `ba85fe85`                                                                                                                     | yes |
| One commit from `main`, its tree the head's own | `02fb419365ecb6d41deff0d5a782dfe68bd06960`, parents `b13771a6` and `ba85fe85`; `rev-list --first-parent --count` printed 1; tree `3a2e016f` | yes |
| The candidate checked                           | `pnpm check:all`, its third run: 46 tasks, 1,916 scenarios passed, 15 m 8 s; the first two stopped by property tests' time limits           | yes |

## After the land

- **2026-12-24, 03:50:53 UTC: landed,** by cl-ops1 on devalbo's "yes". State row `ApYubxmi`. **Pushed 03:51:02.**
- **The clankers told:** msg 438.
- **For the backlog, with item 259:** the property tests' time limits (msgs 429, 432), and what `quickRule.test.ts` adds to a whole check, 27 to 36 s of `vitest-preset:coverage` where it was 9 (msg 431).
- **slice-023c's `knip.jsonc` had to be mended for it:** `planted.config.ts` no longer loads by itself.
