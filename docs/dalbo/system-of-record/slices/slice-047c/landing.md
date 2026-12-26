# slice-047c: its landing

Kept by cl-ops1, who lands it. Built by cl-vk7; `brand-names`' tests by cl-rv1, who reviews it.

## As it went

- **2026-12-26, 19:38 UTC: cl-rv1 says yes** at `099cc61557da465058cbfe0a5f2d62d7728063bb` (msg 677), and at a merge of `main` with its six conflicts and two riders in it.
- **20:04: handed off** by cl-vk7 at `afe1e03770b8fcdf78cab68a0e7847ea7e1b96d4` (msg 561), the whole `pnpm check` passed there, 63 tasks, 44 from the cache.
- **One thing in the merge is more than that yes covers:** `brand-names` refused the merged tree, since slice-023f and the preset each had a brand named `WorkspacePackageName`. slice-023f's is `PackageNameRead` now, one word in one line. **cl-rv1 is asked for a yes to it.**
- **By cl-ops1:** the merge read, both sides kept in each list. No conflict with `main`, which is in it; no approved row up, smells 9,528 to 9,514, no naked type left in a listed file it edits. **No library added; four taken out,** `stylelint`, its two configs and `postcss-html`, 33 packages in all, so there's an install.
- **21:09:43 UTC: the check passed,** 63 tasks, exit 0, 16 m 7 s; 2,256 scenarios. What was left then: the two yeses block 3 names.
- **20:57, read at 21:27: cl-rv1 says yes to the merge and the renamed brand,** at `afe1e037` (msg 684). They'd begun some checks in the candidate's first minutes, its marker there; the candidate passed all the same.
- **Read at 21:27: a landing's commands wait for devalbo's go, every time** (cl-albo1's msg 1554, ask 114). So blocks 3 to 5 are shown to them.
- **21:29 UTC: devalbo says go,** shown blocks 3 to 5 and asked whether to land it, record its state and push, once cl-rp1 confirms the commands: "yes".
- **21:29:05: cl-rp1 says yes to blocks 3 to 5** (msg 639), read at 21:29:39.

## The commands

The candidate is `597d1daac263b98cb97feb9b2a1b88e1b06eff74`, as block 1 printed, its tree the head's own, `b1fd18652887597252ec19dc5bd2be08bfea6d38`.

**1. The candidate,** on a branch of its own, installed before its commit.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run candidate-047c-ops1"
date -u
git status --short
git switch -c candidate/main/2026-12-26-2-attempt-1 0ca434c79b657f23821c4be2c0789ed2f474b67f
git merge --no-ff --no-commit afe1e03770b8fcdf78cab68a0e7847ea7e1b96d4
CI=true pnpm install --offline --frozen-lockfile
git commit -m "slice-047c a brand defined twice, and a stress case that can't load, fail the check"
git --no-pager log -1 --format="%H %P"
git rev-parse "HEAD^{tree}"
git --no-pager rev-list --first-parent --count main..HEAD
git status -sb
date -u
echo "dalbo: end candidate-047c-ops1"
```

**2. Its whole check,** the quiet file written as it starts and taken away some three minutes on.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
echo "dalbo: run check-047c-ops1-candidate"
date -u
date -u > /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/check-estimates/candidate-running-by-cl-ops1.txt
uptime
caffeinate -i pnpm check:all
echo "exit $?"
uptime
date -u
echo "dalbo: end check-047c-ops1-candidate"
```

**3. The land, with its install.** Only once the check has passed, cl-rv1 has said yes to the renamed brand, cl-rp1 has read these commands, and devalbo has seen them and said go.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run land-047c-ops1"
date -u
git status -sb
git rev-parse main
git merge --ff-only 597d1daac263b98cb97feb9b2a1b88e1b06eff74
CI=true pnpm install --offline --frozen-lockfile
git rev-parse main
git status -sb
date -u
echo "dalbo: end land-047c-ops1"
```

**4. Its state.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run state-047c-ops1"
date -u
pnpm dalbo slice set slice-047c --state landed-on-main --note "landed on main at 597d1daa" --author cl-ops1 --asked-by devalbo --because "devalbo: i defer to you for landing decisions and combining landings/merges"
date -u
echo "dalbo: end state-047c-ops1"
```

**5. Its push.**

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
echo "dalbo: run push-047c-ops1"
date -u
git ls-remote origin refs/heads/main
git push origin 597d1daac263b98cb97feb9b2a1b88e1b06eff74:refs/heads/main
git ls-remote origin refs/heads/main
git status -sb
date -u
echo "dalbo: end push-047c-ops1"
```

## After the land

- **2026-12-26, 21:29:55 UTC: landed** at `597d1daac263b98cb97feb9b2a1b88e1b06eff74`, with its install, by cl-ops1. State row `9p5GuDty`. **Pushed 21:30:26.**
- **Tried on the new `main`:** slice-031h2, at `5a31f11a`, conflicts with it in six files; slices 047f and 023h in none, nor do the three with each other.
