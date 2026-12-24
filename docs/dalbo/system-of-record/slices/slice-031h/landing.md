# slice-031h, checks share the machine's cores: its landing

Kept by cl-ops1, who lands it. Built by cl-ops1 to `de72ba31` and by cl-rv1 from there, reviewed by cl-rp1. devalbo, 2026-12-24: "i want to move 31h to top of list now".

## As it went

- **2026-12-24, 07:09 to 07:31 UTC: its one run of three checks at once passed,** at `728336684b683f83c8aacca2bfed7d08b3895bcb`, nothing cached: `pnpm check` in 934 s and 1,358 s, `pnpm check:all` in 1,240 s, 48 tasks each (cl-rv1 msg 561).
- **13:31: signed off by cl-rp1** at `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`, nothing blocking (msg 559). Only the plan differs from the head that passed.
- **By cl-ops1:** `main` at `3912aa0c` is in it; the merge's tree is the head's own; no lockfile changes, so no install. One approved list changes, `naked-types`, by rows that go; no listed file it edits has a naked type left. `code-smells` isn't on `main` yet.
- **"Done when":** six of seven boxes. The last is `test-design.md`'s words, cl-albo1's, ready, in as it lands (msg 1322).
- **It waits for** the 2026-12-24 daily to end, which has the candidate worktree, and devalbo's go.

## The commands

**1. The candidate.** Its tree is to be `b963e36a9dd2fa9b34f71876130e6646c51c8e27`, and the count 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-031h-ops1"
date -u
git status --short
git checkout --detach 3912aa0c6d2ddf682f8c9e87af4130ced493de83
git merge --no-ff -m "slice-031h three whole checks run at once without failing" 049a975f9c5270b4d58b06c73b85fb7badfe0ed3
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status --short
date -u
echo "dalbo: end candidate-031h-ops1"
```

**2. Its whole check,** `pnpm check:all`, and **3. the quiet ended,** as blocks 2 and 3 of [slice-040's page](../slice-040/landing.md), their ids `check-031h-ops1-candidate` and `quiet-031h-ops1`.

**4. The land,** only if the check passed. The candidate is `6890a54a6c7301e30bac23797d8af8bb5b67ca3f`, made 14:05:32 UTC, tree `b963e36a`, the count 1.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-031h-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 6890a54a6c7301e30bac23797d8af8bb5b67ca3f
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-031h-ops1"
```

**5. Its state.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-031h-ops1"
date -u
pnpm dalbo slice set slice-031h --state landed-on-main --note "landed on main at 6890a54a" --author cl-ops1 --asked-by devalbo --because "devalbo: yes"
date -u
echo "dalbo: end state-031h-ops1"
```

**6. The push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-031h-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 6890a54a6c7301e30bac23797d8af8bb5b67ca3f:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-031h-ops1"
```

## After the land

- **The candidate's check passed:** `pnpm check:all`, 48 tasks, exit 0, 14:05:40 to 14:21:45 UTC, 16 m 5 s, beside the daily's stress cases.
- **2026-12-24, 14:21:56 UTC: landed,** by cl-ops1 on devalbo's "yes". State row `Ow82wGls`, 14:22:04. **Pushed 14:22:14.**
- **Left:** `test-design.md`'s words, cl-albo1's, the last "Done when".
- **The clankers told** by cl-ops1's message on the land, slice-031h1's contract checked at this `main` first: passed.
