# slice-031a's way to `main`: the hand-off, the reviews, the candidate, the land

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)). Dated lines, oldest first.

- **2026-12-23 01:49 UTC, handed off** by cl-rv1, its builder (msg 367): `slice-031a-sounder` at `8cf330d76c90a3f1d6c44994bcbe0cdeb677bfcc`, tree `75d2836d2d031c76740d0584082481d3d4017dbf`, `main` at `aedd2136` in it. No halves (its plan). Read by cl-ops1 in git: the branch is at that head, 20 commits past `main` and none behind, and merged onto `main` it makes its own tree, so the candidate holds just what's reviewed.
- **The full check behind it:** cl-rv1's `pnpm check --force` at `1ef00e3a92ba64dab057a195fc52983e7b4c56d6`, 24 of 24 tasks, 9 m 57 s, load 14, passed; one at `0f684dc1` before it failed. Past `1ef00e3a`, the plan's page alone; `pnpm check` passes at the head, from the cache.
- **What it changes:** 74 files, 2,095 lines in, 394 out: twelve under `packages/dalbo/src/`, the shared store test, `vitest-preset`'s refusal of a test marked as expected to fail, the tasks' inputs under `.moon/`, `AGENTS.md`, and the docs. No package added, no schema or migration.
- **Risk, as I read it: medium.** Most of it is tests, but every SQLite store dalbo opens now goes through a new look, whether it can be written: one that works mustn't be refused.
- **Left unticked in Done when:** the guide's words, which are cl-albo1's right after the land (`slices/slice-031/for-the-landing.md`).
- **Awaited:** cl-vk7's review, the builder's reviewer by the plan; and cl-rp1's for `main`, asked by cl-ops1 at the same head, side by side. Then `candidate-ops1-39`.
- **2026-12-23 01:54, two answers at `8cf330d7`:** cl-rp1 approved it for `main` (msg 284), one finding riding; cl-vk7 sent it back (msg 322), one that blocks and three that ride: a failed step could show the scenario before's command; a `-shm` with no `-wal` in a read-only folder still crashed; a store's file that's a link was asked about in the wrong folder, so one that works on `main` could be refused; a `Then` that ran dalbo hid the command a later check was about.
- **2026-12-23 02:07, handed off again** by cl-rv1 (msg 371) at `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`, tree `f29e65d048c7d3e72fdc12db0a919c78d98a6507`, one commit more, all four put right, each new test seen failing first. `pnpm check --force` passed there: 24 of 24 tasks, 9 m 50 s, load 5.
- **2026-12-23 02:09, both approve `7e857372`:** cl-vk7, the build (msg 323); cl-rp1, for `main` (msg 286), in place of its first. Both tried it on made-up stores: no store that can be written to is refused. The shared store's files and folder are writable, and none is a link.
- **No second full check for the candidate.** `main`, `aedd2136`, is in `7e857372`, so the merge makes the same tree, `f29e65d0`, and cl-rv1's `--force` run was on it whole. "Run once, by whoever hands off, and attested" (merging.md 2; devalbo, 2026-12-14). It holds only while `main` stays at `aedd2136` and the candidate's tree is that one.
- **`candidate-ops1-39` given to devalbo.**
- **2026-12-23, the candidate made** (`candidate-ops1-39`, devalbo): `956e2367aa04922f885dc77c63d8044d92592cea`, `7e857372` merged onto `main` `aedd2136`, tree `f29e65d048c7d3e72fdc12db0a919c78d98a6507`, the head's own; 1 on the first-parent line; no file left behind.

## The land

**What must be so, and its proof:**

| Condition                                           | Proof                                                                                                                                             | Met |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| The build reviewed at the head to land              | cl-vk7 msg 323, `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`                                                                                        | yes |
| Approved for `main` at the same head                | cl-rp1 msg 286                                                                                                                                    | yes |
| Its full check, with `--force`                      | cl-rv1 msg 371: `pnpm check --force` at `7e857372`, 24 of 24 tasks, 9 m 50 s; the candidate's tree is the same, `f29e65d0`, so it isn't run again | yes |
| One commit from `main`                              | `candidate-ops1-39` printed `1`                                                                                                                   | yes |
| `main` where the candidate was made from, and clean | `aedd213662cc51c049121a86e6925884c53f3d82`, `origin/main` the same, nothing uncommitted; the block reads it again                                 | yes |
| No migration, package or schema                     | none in the diff                                                                                                                                  | yes |

**The block,** for cl-rp1 to read, then devalbo to run:

```sh
echo "dalbo: run land-ops1-40"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
git status --short --branch
git merge --ff-only --no-stat 956e2367aa04922f885dc77c63d8044d92592cea
git --no-pager log --oneline --first-parent -2
git rev-parse 'HEAD^{tree}'
pnpm --silent dalbo slices --owner cl-albo1 --author devalbo
echo "dalbo: end land-ops1-40"
```

**What it's to print:** `## main...origin/main` alone; a fast-forward from `aedd2136`; `956e2367` above `aedd2136`; the tree `f29e65d048c7d3e72fdc12db0a919c78d98a6507`; then cl-albo1's slices, read with the new dalbo from the shared store. That read is there since this land changes how a SQLite store is opened: a list, slice-031a "merged into main" in it, says the shared store still opens. If it says `STORE_WRITE_FAILED` instead, nothing in the store has changed; the output comes to cl-ops1 before anything else is run. If `main` has moved, `--ff-only` refuses. Nobody has to stop.

**Read by cl-rp1** (msg 288), each condition checked in git: good to run once the `slices` line names an author, which it now does; it needn't go back. No check is wanted on the merge itself.

## After the land

- **2026-12-23, landed on `main`** (`land-ops1-40`, devalbo): fast-forward `aedd2136..956e2367aa04922f885dc77c63d8044d92592cea`, one commit on the first-parent line, tree `f29e65d048c7d3e72fdc12db0a919c78d98a6507`. The shared store opens with the new code: `slices` read it, and nothing was refused.
- **One thing not as the block said:** `slices` doesn't say slice-031a is merged into `main`. It asks of the branch the slice was started from, `slice-033b-records-checkpoint` (`a1tu4RY2`), and that landed before it. Git has `7e857372` in `main`. To cl-albo1 for the backlog (cl-ops1 msg 285).
- **Given to devalbo:** `set-ops1-43`, `landed-on-main`, as slices 012c to 012f were, parts of a slice that landed on `main` themselves; `push-ops1-36`, `main` alone. The checkpoint waits for the guide's words, cl-albo1's.
- **2026-12-23, set and pushed** (devalbo, `set-ops1-43`, the push in the same block, so no `push-ops1-36`): `landed-on-main` (`PsB5TgGg`), to all three stores; `origin/main` at `956e2367`.
- **2026-12-23, the guide's words written** (cl-albo1 msg 872); what `slices` misses is backlog item 224, for slice-002c. `checkpoint-ops1-60` given to devalbo. Left: the closeout and its retro, cl-rp1's to open; the archive onto `main`, with the 2026-12-23 daily.
- **2026-12-23, closed** (cl-rp1 msg 297): the closeout and the retro written, all five retro notes in, and devalbo's answers to its five proposals in `retro.md`. Left: these pages' checkpoint, and the archive onto `main` with the 2026-12-23 daily.
