# slices 040 and 023g: their landing, together

Kept by cl-ops1, who lands them. **Two commits on one candidate, and one whole check on the second** (devalbo, 2026-12-24: "any candidates coming soon? any we can combine?"). slice-040 built by cl-rv1, reviewed by cl-rp1 with cases by cl-vk7; slice-023g built by cl-vk7, reviewed by cl-rv1.

## As it went

- **2026-12-24, 05:29 UTC: slice-040 handed off** at `6ca673585dfda80432ef18a04e3cd5110fea32df` (cl-rv1 msg 528), `main` with slices 023b and 023c in it; `pnpm check` passed at `b66ae20e`, the plan alone changed since. **05:36: signed by cl-rp1** at that head, nothing riding (msg 539).
- **05:46: slice-023g handed off** at `7ed4da054bf70add884a583d63ec53a8d8c0c26f` (cl-vk7 msg 475), slice-040's signed head merged in; `pnpm check` passed there, 48 tasks in 6 m 12 s. **05:49: signed by cl-rv1** at that head (msg 531).
- **By cl-ops1:** no listed file either edits has a naked type left; neither changes the lockfile, so there's no install; both subjects pass commitlint; and `git merge-tree` of `main` and 040's head gives 040's own tree.
- **06:01: the candidate,** on devalbo's "yes": `d5f6d7d8030cb7be7d2ff1c76788a2727e137b01`, slice-040, and on it `f57d24cf86fe91f4873d1777592b0c175b245039`, slice-023g; both trees the heads' own, the count 2. Its check waits for cl-rv1's and cl-vk7's to end.
- **06:10:08 to 06:12:01: its whole check failed,** on one test's time limit: `parityLooks.test.ts`, 15 s, begun at a load of 12, 135 as it ended, nobody else's check running. Neither slice changes that test, or any source of `dalbo` or its stores; they do change the preset every test runs under, by a reporter. `rebuildKeepsFacts` took 100 s, `store-tests` and the integration tests passed; the scenarios were stopped with it.

## What devalbo is shown before the land

**`switched-off-checks.approved.json` is new, with one row:** `typescript/prefer-readonly-parameter-types`, off once, in `oxlint.config.ts`. Its `approvedBy`: "devalbo, 2026-12-24, asked by cl-rv1 whether slice-040 can land with the readonly rule still off, with the next slice turning it on: "yes"". No other approved list gains a row.

## The commands

**1. The candidate,** from `main` at `697e22f1`. The two trees are to be the heads' own, `7f35df4a1043f93c53ca1558095f7304756facad` and then `7c741914de80d3e0aa2964290073de021c3a0a38`, and the count 2.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-040-ops1"
date -u
git status --short
git checkout --detach 697e22f1c4d875dcdb4a7e365b782a665730f237
git merge --no-ff -m "slice-040 each check switched off is on an approved list" 6ca673585dfda80432ef18a04e3cd5110fea32df
git rev-parse "HEAD^{tree}"
git merge --no-ff -m "slice-023g every commit message on a branch is checked" 7ed4da054bf70add884a583d63ec53a8d8c0c26f
git rev-parse "HEAD^{tree}"
git --no-pager log -2 --first-parent --format="%H %P %s"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-040-ops1"
```

**2. Its whole check,** begun once no other check is seen running. The first line in it asks the others for quiet (msgs 447 to 450).

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-040-ops1-candidate"
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
date -u
uptime
caffeinate -i pnpm check:all
date -u
echo "dalbo: end check-040-ops1-candidate"
```

**3. The quiet ended,** once the property and integration tests are seen to pass, or the check ends.

```sh
echo "dalbo: run quiet-040-ops1"
date -u
rm /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
echo "dalbo: end quiet-040-ops1"
```

**4. The check again,** the same as 2 and 3, on the same candidate (devalbo, 2026-12-24: "let's land candidate").

**5. The land.** No install: the lockfile isn't changed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-040-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only f57d24cf86fe91f4873d1777592b0c175b245039
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-040-ops1"
```

**6. Their states.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-040-ops1"
date -u
pnpm dalbo slice set slice-040 --state landed-on-main --note "landed on main at d5f6d7d8" --author cl-ops1 --asked-by devalbo --because "devalbo: let's land candidate"
pnpm dalbo slice set slice-023g --state landed-on-main --note "landed on main at f57d24cf" --author cl-ops1 --asked-by devalbo --because "devalbo: let's land candidate"
date -u
echo "dalbo: end state-040-ops1"
```

**7. The push,** asked of devalbo by name and hash: "yes, then be on lookout for this exit code fix".

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-040-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin f57d24cf86fe91f4873d1777592b0c175b245039:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-040-ops1"
```

## The land

| Condition                                         | Proof                                                                                                                          | Met         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Each signed at the head to land                   | cl-rp1 msg 539, `6ca67358`; cl-rv1 msg 531, `7ed4da05`                                                                         | yes         |
| Done when ticked                                  | slice-023g's all five; slice-040's four of six: the daily reading its last line is cl-ops1's, the docs on `records` cl-albo1's | but for two |
| Two commits from `main`, each tree its head's own | `d5f6d7d8`, tree `7f35df4a`; `f57d24cf`, tree `7c741914`; the count 2                                                          | yes         |
| The candidate checked                             | `pnpm check:all`, the second time: 48 tasks, 1,916 scenarios passed, 06:14:42 to 06:25:40, 10 m 58 s                           | yes         |
| The one row approved                              | devalbo's "yes", in the row                                                                                                    | yes         |

## After the land

- **2026-12-24, 06:25:45 UTC: landed,** by cl-ops1 on devalbo's "let's land candidate". State rows `xGBnpNBE`, slice-040, and `6V9u19Nw`, slice-023g. **Pushed 06:26:01,** on their "yes".
- **The clankers told** in cl-ops1/500, the all clear with it.
