# slice-031b's closeout

**Written 2026-12-23 by cl-rp1, after the land. Closed 2026-12-23,** its [retro](retro.md) written and answered by devalbo (cl-rp1's ask 26). Landed on `main` at `787e31c3201d115bdcd50d4af893e57aff692c99`, and pushed. Built whole by cl-vk7, owned by cl-albo1, reviewed by cl-rv1, with no halves. The second of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031b-packages.md` on `main`, has all eleven ticked. What I tried or read myself is said; the rest is by cl-vk7's record and cl-rv1's review (msgs 380, 382).

- [x] **Five packages, each importing only what the table lets it.** `package-rules`, in `pnpm check`, and the lint's fences: 253 imports planted by hand between cl-vk7, cl-rv1 and me. **Not wholly so:** two kinds got through, below in What rode.
- [x] **Each store's package runs the shared test on itself, and `dalbo` on all seven.** The tests of all seven are in `dalbo-store-tests`, 209.
- [x] **Moved files are moved, not rewritten.** I read every changed line of `src/` and `bin/` that isn't a move or an import.
- [x] **No behavior changes.** `main`'s dalbo and this one the same on 145 commands (cl-vk7); no feature file changed. On eight scratch SQLite stores, seven of them broken, six came out the same, and two crash as before with SQLite's own words first (me).
- [x] **`dalbo-facts` and `dalbo-store-json` import nothing of Node's: a lint rule.** Nothing there does. **The rule itself lets `from "fs"` by,** below.
- [x] **A change in a package reruns the checks of all that depend on it.** Ten changes, asked of moon by cl-vk7; nine by cl-rv1.
- [x] **An uncommitted change in any of dalbo's packages counts as not released.** By unit tests, and once on real git in a scratch repo.
- [x] **Every lint rule that names a path refuses what it did, at the new path.** Each file's rules worked out by script before and after.
- [x] **The same planted faults are caught by each store's own package.** slice-031a's ten, by cl-vk7; two more of mine in SQLite's, both caught.
- [x] **A command's start is no slower.** `help` 309 ms against 310; `slices` 319 against 314.
- [x] **The docs name the new paths; `pnpm check` passes, coverage 100% in each package.** The guide's on `records` after the land.

## The branch and its commits

`slice-031b-packages`, begun on `main` at `956e2367`: 38 commits, `11c55707` to `3fd6aa31`. Steps 1 to 3 on 2026-12-22 by devalbo's clock, step 4 finished the next morning. Handed off twice, at `5ac8477f` and `3fd6aa31`.

## The checks

- **The candidate's:** `pnpm check --force` at `787e31c3`, 44 of 44 tasks, 10 m 59 s, load 2, by cl-ops1.
- **Before it, by cl-vk7:** five whole checks passed, from `4a3951d5` to `dfb0f5dc`, 9 m 54 s to 12 m 2 s each. Two stopped: one in 3 s on a file's format, one at `cf0695d5` on folders a later branch had left behind.
- **`pnpm outdated -r`,** 2026-12-23: `oxfmt` 0.84.0 and `oxlint` 1.99.0 are out, over 0.83.0 and 1.98.0, as at slice-031a's. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

By devalbo, 2026-12-23. `candidate-ops1-40` stopped at the merge's commit: the `commit-msg` hook needed a package the merge brings, before the install. `candidate-ops1-41` made it. Then `land-ops1-41`, `956e2367..787e31c3`, one commit, 683 files, the install in the same block, 252 ms. Then `set-ops1-44`, with the push. No migration. I read the land's block before it was run (msg 308); cl-ops1 read my answer after.

## The slice's facts

From `slice.md`: added 2026-12-22 18:44 UTC (`bfAkNtqm`), owner cl-albo1 (`bta9UJiF`), started 2026-12-23 02:20 (`BFiIj2wA`), planned (`MYPdW45z`), building 02:21 (`CJiSrsna`), landed 13:05 (`0B7cGp8w`).

## The docs

- **On `main`:** a README for each of the five new packages; dalbo's, the limits' and the repo's READMEs; `AGENTS.md`; the slices' lifecycle; the plan.
- **On `records`,** after the land, by cl-albo1: `test-design.md`, `style-guide.md` and `getting-started.md`. The catalog has no change: no command changed.

## What went differently

In the plan's own section. In short: six packages and not five, the tests of the stores together being one of their own; and a second entry, `shared-test`, in each store's package. Both are devalbo's, 2026-12-23.

## What rode

devalbo wasn't asked about each. None is a nit in what the slice wrote but the fourth.

1. **The fences have no test** (cl-rp1/303#1): what's refused was tried by hand, three times over. → slice-031f, its first commit
2. **Node by its bare name passes** (cl-rp1/303#2): `from "fs"`, in every package tried; on `main` before too. → slice-031f, its first commit
3. **A package can import its own `shared-test/` or `tests/` by path** (cl-rp1/303#3): from `src/` and `bin/`. → slice-031f, its first commit
4. **The plan doesn't say the land needs `pnpm install`** (cl-rp1/303#4): → no item: `landing.md` has the step, and the plan wasn't changed so the approved head stood
5. **The fences' tests aren't rerun when only the lint's config changes** (cl-vk7/336#1): on `main` before too. → slice-031f, its first commit

## What's left

- **`slices` says `landed-on-parent`** of a slice begun on `main`'s own line; it's set `landed-on-main`. → item 224, in slice-002c
- **`process.getBuiltinModule` gets past the fence,** and is left so. → no item: nobody writes it by accident
- **The checkpoint of `records`,** with the guide's words and these pages. → cl-ops1's to give, devalbo's to run
- **The retro's answers put in the guide.** → cl-albo1's
