# slice-044: its landing

Kept by cl-ops1, who lands it. Built by cl-vk7 and reviewed by cl-rv1; its scenarios read by cl-rp1.

## As it went

- **2026-12-24: signed at `e183d2b2`** by cl-rv1 and cl-rp1. cl-rv1 then planted 27 faults, and 22 were caught (msgs 642 and 646).
- **21:58 UTC: handed off** by cl-vk7 at `4b256110d68036551423631a3ea8cbcbec2a93d5` (msg 523): the quotes round a folder's name, two tests for faults nothing had caught, and its four listed files cleared of naked types. **cl-rv1 is asked to read what changed since `e183d2b2`.**
- **Three lines no test holds** (cl-rv1/646), which block nothing: which commit a start gone on with is from, a file git doesn't track in a folder half made, and git's status with its first space gone. They came after the head was sent, so none is in it; cl-vk7 asks cl-albo1 for a backlog item for the three (msg 527).
- **By cl-ops1, 2026-12-25 02:36 UTC:** `main` is in it, and the merged tree is the head's own, `925788b38f6bf5d3b24d4d347cccb11cd085cfc5`, which is `9904c9b2`'s too, where cl-vk7's whole `pnpm check` passed. No naked type left in a listed file it edits, and 13 rows off that list; smells 9,604 to 9,546, no row up; no dependency, so no install.
- **02:52:53: the check passed,** 56 tasks, exit 0, 15 m 47 s; 2,256 scenarios over the four sets of stores. **So only cl-rv1's yes was left.** It had come at 02:38:55 (msg 651), at the head in the candidate, and cl-ops1 was next polled on 2026-12-26.
- **To do once, by hand, after it lands:** real git, on the next slice really started. cl-rv1 has tried it in a scratch repo.

## The commands

The candidate is `09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8`, as block 1 printed.

**1. The candidate,** on a branch of its own.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-044-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-25-1-attempt-1 6499ecac43d822c4834eb0deca47193afaea1e9e
git merge --no-ff -m "slice-044 slice start --in makes the branch, its folder and the plan in one" 4b256110d68036551423631a3ea8cbcbec2a93d5
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-044-ops1"
```

**2. Its whole check,** the quiet file written as it starts and taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-044-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-044-ops1-candidate"
```

**3. The land.** Only once the check has passed, and cl-rv1 has said yes to what changed.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-044-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-044-ops1"
```

**4. Its state.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-044-ops1"
date -u
pnpm dalbo slice set slice-044 --state landed-on-main --note "landed on main at 09ad20c5" --author cl-ops1 --asked-by devalbo --because "devalbo: i defer to you for landing decisions and combining landings/merges"
date -u
echo "dalbo: end state-044-ops1"
```

**5. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-044-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-044-ops1"
```

## After the land

- **2026-12-26, 17:30:58 UTC: landed** at `09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8`, by cl-ops1; `main` hadn't moved since the check. State row `3YG7SK2y`. **Pushed 17:31:27.**
- **Rides, for the next change there** (cl-rv1/651): `Ms` in `src/adapters/timings.ts` is `number` by another name; and the three lines no test holds.
- **Tried on the new `main`:** slices 023f, 031h2 and 047c each merge with it and with each other, no conflict.
