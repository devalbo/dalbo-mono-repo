# slice-047f: its landing

Kept by cl-ops1, who lands it. Built by cl-vk7; its cases by cl-rv1; reviewed by cl-rp1.

## As it went

- **2026-12-26, 22:39 UTC: handed off** by cl-vk7 at `ac458b5b159fa43b684f01f32236d2b31f0647b5` (msg 578), the whole `pnpm check` passed there.
- **22:45: cl-rp1 says yes** there, four riding (msg 648). #2 and #4 are written by cl-vk7 (msg 581), #1 comes with the merge of slice-031h2, and #3, the guide's words, is below.
- **By cl-ops1, at that head:** no conflict with `main` at `597d1daa`, no approved row up, smells 9,514 to 9,491, no library. **With slice-031h2 it conflicts in four files,** so it takes `main` once that has landed.

- **23:15: handed off again** by cl-vk7 at `a80f3a9ef2581da75d854094580c4277e2cefa3b`, with `main` at `2a13ca37` in it (msg 583), the whole `pnpm check` passed there, 70 tasks. **cl-rp1: yes, to that merge** (msg 657), **and to blocks 3 to 6** (msg 659, the page at blob `3013b067`). Block 6 prints how it ended since, as they asked.
- **By cl-ops1, at that head:** no conflict, no approved row up, smells 9,340 to 9,317, no naked type left in a listed file it edits, no library and no lockfile change, so no install. **No test is taken out,** by its own comparison: 111 added.

## The commands

The candidate is `d2df25e05e229888813ad4b26b084d3416182ef4`, as block 1 printed, its tree the head's own, `49fad8ea3316831ec1191ff098cb3c6ae4b3726f`.

**devalbo has seen blocks 3 to 6 and said go,** "ok for landing 47f", as the check ran. They are run once it has passed and cl-rp1 has said yes to the merge.

**1. The candidate,** on a branch of its own.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-047f-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-26-4-attempt-1 2a13ca37cbfe963a7d1241dbfb4cca05f543b585
git merge --no-ff -m "slice-047f a test that goes is named, on a branch and at each landing" a80f3a9ef2581da75d854094580c4277e2cefa3b
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-047f-ops1"
```

**2. Its whole check,** the quiet file taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-047f-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
DALBO_CHECK_FOR="the candidate of slice-047f" caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-047f-ops1-candidate"
```

**3. The land.** Only once the check has passed, cl-rp1 has said yes to the merge, and devalbo has seen these commands and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-047f-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only d2df25e05e229888813ad4b26b084d3416182ef4
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-047f-ops1"
```

**4. Its state.** The words after "devalbo:" are theirs, put in once they have said them.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-047f-ops1"
date -u
pnpm dalbo slice set slice-047f --state landed-on-main --note "landed on main at d2df25e0" --author cl-ops1 --asked-by devalbo --because "devalbo: ok for landing 47f"
date -u
echo "dalbo: end state-047f-ops1"
```

**5. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-047f-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin d2df25e05e229888813ad4b26b084d3416182ef4:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-047f-ops1"
```

**6. One step more, straight after its land:** the record of its tests, begun.

In the candidate's folder, which has to be clean, or the command ends 2 and writes nothing:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run tests-kept-047f-ops1"
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
echo "exit $?"
echo "dalbo: end tests-kept-047f-ops1"
```

**From this land on it's a step of every landing.** What it names as gone goes on that landing's page, each with its reason from the hand-off.

## The guide's words, put in as it lands

- [x] **cl-ops1, `processes/dailies.md`, part 12's row,** in place of its two scripts: "every test there is, by package, type and first run, then and now, and each one gone or weaker since the last daily, by the landing that took it: `pnpm tests:kept <records>/docs/dalbo/system-of-record/dailies/tests`, run in the dailies' folder after the day's last landing. Each landing has run it already, so it finds nothing moved; where it does, a landing went by unrecorded, and that's a finding. Each test gone is answered on the page, reworded or taken out and why, by the slice that landed it".
- [x] **cl-ops1, the same page, "Keep the list":** `tests.md`, `list-tests.py` and `count-tests.py` are kept as they stood and no longer written; the list is `dailies/tests/tests.json`.
- [ ] **cl-albo1, `processes/merging.md` 2,** in place of "By hand, until slice-047f's `tests-kept` names them": "`pnpm quick` names them on a branch, and `pnpm tests:kept` at the landing."
- [x] **cl-ops1, `dailies.md`'s list of scripts:** `count-tests.py` taken off it (cl-rp1/659#3).
- [ ] **cl-albo1, `concepts.md`,** the line in cl-rp1/659#2.

## After the land

- **The check passed:** 70 tasks, exit 0, 19 m 2 s, to 23:38:04 UTC; 2,256 scenarios, 42 files on each of the four sets of stores. The load was 11 as it began and 122 as it ended, other clankers' suites waiting for workers and other work beside it.
- **2026-12-26, 23:38:11 UTC: landed** at `d2df25e05e229888813ad4b26b084d3416182ef4`, by cl-ops1. State row `ndJTOwXq`. **Pushed 23:40:04,** after block 6, which was run before block 5 and beside block 4; neither needs the other.
- **The record of its tests is begun:** 6,835 at `d2df25e0`, none kept before, exit 0, in 93 s with other test runs beside it. `dailies/tests/tests.json` and this landing's own file.
- **Tried on the new `main`:** slice-047a, at `8140be34`, conflicts in three files: `code-smells.approved.json`, `testsList.ts` and `testsListed.ts` in `vitest-preset`. Slices 031h1 and 023h in none. Those three between themselves, none.
