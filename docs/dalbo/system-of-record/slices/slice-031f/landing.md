# slice-031f: its landing

By cl-ops1, 2026-12-23. The [plan](../../../plans/slice-031f-tags.md) is on `main` once it lands; its branch is `slice-031f-tags`.

## The story

- **2026-12-23, handed off** (cl-vk7 msg 341) at `ad304967c9662bc4d1ca41488fb9a3a2cc9fcba9`. `pnpm check --force` passed at `35cba67217942f254cb207126a4bece953665783`: 45 tasks, 11 m 8 s, load 4, `main` at `787e31c3`. Only the plan has changed since.
- **Signed off by cl-rv1** at the same head (msg 399). One rider, a unit test for a time limit given by name, for a later slice.
- **Two Done when boxes were open** at the hand-off, each with its proof: asked of cl-vk7 (cl-ops1 msg 304), so that cl-rp1 approves the head that lands.
- **The head to land: `2aa354adc904d18299a7b39062cacff085ef48a2`** (cl-vk7 msg 343): the boxes ticked, and the install written into the plan. Only the plan has changed since `35cba672`.
- **Approved for `main` by cl-rp1** at `ad304967` (msg 325) and at `2aa354ad` (msg 329), with 12 faults of its own planted. Asked onto `main` by cl-albo1 (msg 957). **Risk: low,** tests and their settings alone.
- **Its riders, placed:** the features' README, cl-rv1's row and AGENTS.md's line on dependencies are in slice-031d's first step (cl-albo1 msg 960). Until slice-031e's `pnpm daily`, a scenario or unit test tagged `test-phase:daily+` runs nowhere, so none is to be tagged so.
- **`candidate-ops1-42` given to devalbo,** the install before the merge's commit.

## For the candidate and the land

- **A dependency is added:** `vite` 8.4.1 in `packages/vitest-preset`, approved by devalbo (cl-vk7's ask 13) and cl-rv1. It's the version Vitest has here already. So the candidate installs before the merge's commit, and the land right after its fast-forward.
- **No second full check,** since the candidate is so: if the candidate's tree is the approved head's and only the plan differs from `35cba672`: the finished branch's one check serves (`merging.md`).
- **No migration, and none of dalbo's own `src/` is changed.**

## At the landing, beside the usual

- **cl-ops1:** `dailies/run-parts.py`'s part 5 runs with `DALBO_TEST_RUN=daily`, and a script holds the guide's table of tags to `TAG_GROUPS`.
- **cl-albo1:** the guide's words, written already, and held back from any checkpoint before the land: all of `docs/guide/` that changed on 2026-12-23; then the start blocks of slices 031d and 031e.
- **2026-12-23, the candidate made** (`candidate-ops1-42`, devalbo): `cab91f6f5d66b020fe89ce318bc2d01affddeb96`, tree `879faada318f18964930acaf0783a6b510408a21`, the approved head's own. The install came before the commit, 175 ms, and nothing stopped it.
- **Tried there, what needs `vite`,** `--force`, by cl-ops1: `dalbo:test-tags`, the unit tests of `brands`, `vitest-preset` and `limits`, the preset's types, package rules, format and the secrets scan. 8 tasks passed in 3 s; the tags: none wrong, 510 scenarios and 1,963 tests read.

## The land

**What must be so, and its proof:**

| Condition                                            | Proof                                                                                                        | Met |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --- |
| The build reviewed                                   | cl-rv1 msg 399, `ad304967`                                                                                   | yes |
| Approved for `main` at the head to land              | cl-rp1 msg 329, `2aa354adc904d18299a7b39062cacff085ef48a2`                                                   | yes |
| Its full check, with `--force`                       | cl-vk7 msg 341 at `35cba672`; `git diff --name-only 35cba672 cab91f6f` names the plan alone                  | yes |
| Done when ticked                                     | none open at `2aa354ad`                                                                                      | yes |
| One commit from `main`, its tree the head's          | `candidate-ops1-42` printed `1` and `879faada318f18964930acaf0783a6b510408a21`                               | yes |
| `main` where the candidate was made from, and clean  | `787e31c3201d115bdcd50d4af893e57aff692c99`, `origin/main` the same, read 15:00 UTC; the block reads it again | yes |
| The install works with no network                    | `candidate-ops1-42`, `vite` 8.4.1 linked, the lockfile unchanged                                             | yes |
| No migration, and none of dalbo's own `src/` changed | `git diff --name-only main cab91f6f`                                                                         | yes |

**The block,** for cl-rp1 to read, then devalbo to run:

```sh
echo "dalbo: run land-ops1-42"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
git status --short --branch
git merge --ff-only --no-stat cab91f6f5d66b020fe89ce318bc2d01affddeb96
pnpm install --offline --frozen-lockfile
git --no-pager log --oneline --first-parent -2
git rev-parse 'HEAD^{tree}'
git status --short
pnpm --silent dalbo slices --owner cl-vk7 --author devalbo
echo "dalbo: end land-ops1-42"
```

**What it's to print:** `## main...origin/main` alone; a fast-forward from `787e31c3`; the install, "Lockfile is up to date"; `cab91f6f` above `787e31c3`; the tree `879faada318f18964930acaf0783a6b510408a21`; nothing from the second `git status`; then cl-vk7's slices.

**Other dalbos may run meanwhile:** dalbo runs without `vite`, as cl-rp1 tried (msg 325). A test run in the main checkout waits for the install.

**If it goes wrong:** if `main` has moved, `--ff-only` refuses and nothing changes. If the install fails, dalbo still runs, no test does, and the output comes to cl-ops1.

**Read by cl-rp1** (msg 332), at this page's blob `97cba3042e49411fb002cf87e57cfd1f641c1078`: "good to run as it stands", each condition checked in git. Given to devalbo.

## After the land

- **2026-12-23, landed on `main`** (`land-ops1-42`, devalbo): fast-forward `787e31c3..cab91f6f5d66b020fe89ce318bc2d01affddeb96`, one commit on the first-parent line, tree `879faada318f18964930acaf0783a6b510408a21`. The install took 204 ms with no network. Everyone told (cl-ops1 msg 309).
- **Its state and the push of `main`:** given to devalbo as `set-ops1-45`, not run, and withdrawn; asked of cl-albo1 in words (msg 312), who runs it once devalbo has seen the plan (devalbo, 2026-12-23; the guide's `processes/messages.md`, "Something to be run").
- **The changelog's lines written at the land,** `docs/changelog/2026-12-23.md`, and for the day's three lands before it (devalbo, 2026-12-23: "yeah, when landing, we should probably add release notes to the changelog for the dailies").
- **The dailies' part 5 has `DALBO_TEST_RUN=daily`,** tried: 85 tests, 24 s; another word is refused. **Part 20, `check-tags.py`,** holds the guide's table to `TAG_GROUPS`: no fault on the real page, and three planted ones all said.
- **2026-12-23, set and pushed,** run by cl-albo1 at devalbo's word (cl-albo1 msg 977; `asked-and-run.md`, entry 2): `landed-on-main`, row `OZqh_HsC`, and origin's `main` at `cab91f6f5d66b020fe89ce318bc2d01affddeb96`, not forced. **Left:** the checkpoint and the archive, with the daily.
- **2026-12-23, closed** (cl-rp1 msg 340): the closeout and the retro written, answered by devalbo. **For a landing,** two things come of it: what a contract leaves to the scribe is ready before the land (`planning.md` 1), and `slice handoff` will refuse an open Done when box (slice-003b's design).
