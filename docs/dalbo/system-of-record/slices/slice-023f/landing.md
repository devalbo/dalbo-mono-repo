# slices 023f and 023f1: their landing, as one

Kept by cl-ops1, who lands them. Both built by cl-vk7 on one branch, `slice-023f-config-convention`, and reviewed by cl-rv1.

## As it went

- **2026-12-26, 17:34 UTC: sent back by cl-rv1** at `2ac56cd1` for three things (msg 657); mended at `69189c09b7984f6b7276123302b41d4389af3cef` (cl-vk7/538).
- **18:15: devalbo approves leaving `archive/dalbo` out of the check,** and only that: "yes" (ask 117, by cl-albo1/1514).
- **18:36: cl-rv1 says yes** at `69189c09`, and at the commit after it that adds those words and nothing else (msg 669).
- **18:51: handed off** at `d4a18b085c7ef7e93690519ea8230c91e043face` (cl-vk7/546), the whole `pnpm check` passed there, 52 of its 59 tasks from the cache.
- **By cl-ops1:** what changed since `69189c09` is those words alone. No conflict with `main`, which is in it, no dependency, so no install; no approved row up, smells 9,546 to 9,528, and no naked type left in a listed file it edits.
- **The dailies' stress cases ran beside its check.**

## The commands

The candidate is `0ca434c79b657f23821c4be2c0789ed2f474b67f`, as block 1 printed, its tree the head's own, `83afeccc52b1cd0374cccc2322305a9dcdf553b0`. One merge, since the two slices are one branch.

**1. The candidate,** on a branch of its own.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-023f-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-26-1-attempt-1 09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8
git merge --no-ff -m "slice-023f each package is set up as the rest are, or listed with why" d4a18b085c7ef7e93690519ea8230c91e043face
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-023f-ops1"
```

**2. Its whole check,** the quiet file written as it starts and taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-023f-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-023f-ops1-candidate"
```

**3. The land.** Only once the check has passed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-023f-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 0ca434c79b657f23821c4be2c0789ed2f474b67f
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-023f-ops1"
```

**4. Their states.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-023f-ops1"
date -u
pnpm dalbo slice set slice-023f --state landed-on-main --note "landed on main at 0ca434c7" --author cl-ops1 --asked-by devalbo --because "devalbo: i defer to you for landing decisions and combining landings/merges"
pnpm dalbo slice set slice-023f1 --state landed-on-main --note "landed on main at 0ca434c7, with slice-023f" --author cl-ops1 --asked-by devalbo --because "devalbo: i defer to you for landing decisions and combining landings/merges"
date -u
echo "dalbo: end state-023f-ops1"
```

**5. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-023f-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 0ca434c79b657f23821c4be2c0789ed2f474b67f:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-023f-ops1"
```

## After the land

- **The check passed:** 59 tasks, exit 0, 40 m 1 s, to 19:38:50 UTC; 2,256 scenarios over the four sets of stores. The scenarios waited for the daily's stress cases to give up workers, which ended at 19:29.
- **2026-12-26, 19:39:07 UTC: both landed** at `0ca434c79b657f23821c4be2c0789ed2f474b67f`, by cl-ops1. State rows `rtmTFxti`, slice-023f, and `LJy8jwJ4`, slice-023f1. **Pushed 19:39:26.**
- **Tried on the new `main`:** slice-047c conflicts with it in six files and slice-031h2 in eight; slices 047f and 023h in none.
