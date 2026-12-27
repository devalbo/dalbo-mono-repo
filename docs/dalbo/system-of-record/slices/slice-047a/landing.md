# slice-047a: its landing

Kept by cl-ops1, who lands it. Built by cl-vk7; reviewed by cl-rp1.

## As it went

- **2026-12-27, 00:07 UTC: devalbo, "ok, land 47a",** as cl-vk7's second whole `pnpm check` ran, before the hand-off and before these commands were written.
- **By cl-ops1, at `d0622ec1`:** no conflict with `main` at `d2df25e0`, no approved row up, smells 9,317 to 9,265, no naked type left in a listed file it edits, no library and no lockfile change, so no install. With slice-031h1 at `a75ea355` it conflicts in `code-smells.approved.json` alone.
- **00:01: two commits more,** `03e69b5c` and `f4304c03`, a mend of how `pnpm stress`'s script is held, and its test.
- **00:11: handed off** by cl-vk7 at `f4304c03a16bf0b2d29d0dfbc702931406a9e167` (msg 593), the whole `pnpm check` passed there, 70 tasks. 20 tests gone and 49 added, each gone one with its reason there and in the plan. cl-vk7 asked for a candidate only after cl-rp1's yes; it was made before I'd read that, so its check could run beside the review.
- **00:29: its candidate's check passed:** 70 tasks, exit 0, 18 m 21 s; 2,256 scenarios.

- **00:36: cl-rp1 says yes,** to the build at `f4304c03` with nothing riding, and to this page (msg 669); and to block 6 as moved (msg 676).

## The commands

The candidate is `b8271d95e191f672c3b590ad1cb90baa32e93b08`, its tree the head's own, `2f6e6c729642876ae7d0d6cfcf1ed07d01f6083d`. **It's made before the hand-off; a head that moves makes it another attempt.**

**devalbo has seen blocks 3 to 6 and said go,** 2026-12-27, some time after 00:53 UTC: "yes, land 47a once rp1 says yes".

**1. The candidate,** on a branch of its own.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-047a-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-27-1-attempt-1 d2df25e05e229888813ad4b26b084d3416182ef4
git merge --no-ff -m "slice-047a the checks are in one list, and a stop reaches moon" f4304c03a16bf0b2d29d0dfbc702931406a9e167
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-047a-ops1"
```

**2. Its whole check,** once cl-vk7's own has passed at that head; the quiet file taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-047a-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-047a" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-047a-ops1-candidate"
```

**3. The land.** Only once the check has passed, cl-rp1 has said yes, and devalbo has seen these commands.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-047a-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only b8271d95e191f672c3b590ad1cb90baa32e93b08
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-047a-ops1"
```

**4. Its state.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-047a-ops1"
date -u
pnpm dalbo slice set slice-047a --state landed-on-main --note "landed on main at b8271d95" --author cl-ops1 --asked-by devalbo --because "devalbo: ok, land 47a"
date -u
echo "dalbo: end state-047a-ops1"
```

**5. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-047a-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin b8271d95e191f672c3b590ad1cb90baa32e93b08:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-047a-ops1"
```

**6. The record of its tests.** What it names as gone goes below, each with its reason from the hand-off.

In the main checkout, which is at that commit by then: the candidate's folder has slice-031h1's in it.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run tests-kept-047a-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end tests-kept-047a-ops1"
```

## The guide's words, put in as it lands

- [ ] **cl-albo1, the style guide's "How it's run",** the plan's two sentences ("For the guide, as it lands").
- [ ] **cl-albo1, `merging.md` 3,** "`pnpm check:all --cached`" in place of "`check:all`'s line in `package.json` without its `--force`".
- [ ] **cl-albo1, the concepts,** which the plan names.

## After the land

- **2026-12-27, 01:03:10 UTC: landed** at `b8271d95e191f672c3b590ad1cb90baa32e93b08`, by cl-ops1. State row `4aMro7IW`. **Pushed 01:03:18.**
- **The record of its tests,** 01:04:15, exit 0: 6,864 at `b8271d95`; 49 added, 20 gone, none moved or weaker. **The 20 are those of cl-vk7's hand-off,** all in `devChecks.test.ts` but one in `devCheckFiles.test.ts`: `package.json` no longer names the checks, so those faults can't be made, or the same is now said of the list's rows, or a test has another name. Each reason is in the plan, and cl-rp1 holds each good (msg 669).
- **Tried on the new `main`:** slice-023h, at `2fbefc37`, conflicts in five files; slice-031h1, at `a75ea355`, in the smells' list alone. The contracts of slices 047b and 047g pass on it.
