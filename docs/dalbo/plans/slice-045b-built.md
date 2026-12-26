# slice-045b: dalbo is built, and each build says what it is

Branch `slice-045b-built`. Decided by devalbo.

Affects: `packages/dalbo/bin/build.ts` and `src/build/`; `src/recording/conditions.ts`, `src/commands/store/released.ts` and the ports; `bin/run/pollHook.ts`; `dalbo --version`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", to the plan, its contract, and `vite` 8.4.1 as a development dependency of `packages/dalbo`. By cl-albo1, from backlog item 257, with a yes from cl-ops1 (443) and cl-rp1 (518). Part of slice-045. It waits for nothing. slice-002e's first part waits for it, and slice-035 for that (devalbo, 2026-12-24: "yes", to that order).

## Why this slice

dalbo is TypeScript run as it is, and Node won't run TypeScript from `node_modules`, so no other repo can install it. And nothing names which dalbo a result came from but its checkout's commit, which says nothing of what wasn't committed.

## Interview

- devalbo, 2026-12-23, to cl-rp1: "i'd really love a build version number to lock this down and define the build"; "yeah, build time, git hash, some type of date/timestamp should be the main build identifiers".
- devalbo, 2026-12-24: "does 2e use a compiled/built dalbo?"; then "yes", to this slice making the build that slice-002e installs.

## Goal

one command builds a dalbo that runs from anywhere, and it says when it was built, from which commit, and exactly what's in it.

## Done when

- [x] **`pnpm dalbo:build`** writes `packages/dalbo/dist/`, and what's there runs from a folder outside the repo, on each store and on the trio. _Shown by:_ `tests/integration/bins/built.test.ts`, on `sqlite`, `evolu`, `jsonl-fs`, the pair and the trio.
- [x] **`dalbo --version`** says the time, the commit, and whether it's what landed; run from source, it says so. _Shown by:_ `running.test.ts`; the scenario ALL-40, from source; `built.test.ts`, from a build.
- [x] **The same source has the same content hash,** built in two folders; a printed word changed, a file of `defaults/`, a migration or the lockfile, each gives another; the time and the commit don't. _Shown by:_ `made.test.ts`; two folders in `built.test.ts`; and by hand, two checkouts with one hash and each of the four changes with another.
- [x] **A built dalbo gives its own commit** in what's kept of each run, wherever it's installed. _Shown by:_ `built.test.ts`, by the row in the JSON store.
- [x] **One that isn't from what landed, or can't say, is refused** on a store others share. _Shown by:_ `releasedBuild.test.ts`, `released.test.ts`.
- [x] A broken build fails `pnpm check`. _Shown by:_ `built.test.ts` is in the `integration` task; with the migrations left out of the build it failed.
- [ ] The docs in the same commits: the README, the command catalog and the concepts, on `records`.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Built by `vite` 8.4.1,** which the repo has. Our own packages go in; the five outside libraries dalbo uses don't, since Evolu brings a native file. One new line in `packages/dalbo`'s development dependencies, for devalbo's yes.
2. **Tried in scratch,** `main` at `b13771a6`, the script at `slices/slice-045/build-tried.mjs`: under half a second, 0.8 MB of JavaScript. Packed, and installed in an empty project, it ran `init`, `slice add`, `slices` and `sliks tx` on the JSON store and on all three stores together. It started about a third sooner than the source: 0.9 s for 1.3, on a very busy machine.
3. **All it reads is in `dist/`:** the JavaScript in `dist/app/bin/`, the migrations beside it, and `defaults/`, `schemas/` and `skills/` copied into `dist/`. So what's hashed is what's run (cl-rp1/512#2). Tried on the trio: what dalbo finds by its own place is still two folders up, with no path changed.
4. **It writes nothing into `dist/` as it runs.** Node's compile cache goes by the same count of folders, and landed in `dist/node_modules/` when tried. A build's goes beside `dist/`.
5. **What it is, in `dist/build.json`:** the time, the commit, where that commit stands, and a hash of the content. The contract: [build.contract.ts](../slice-045/contract/build.contract.ts).
   - **The hash is of each file in `dist/` but `build.json`, and of the lockfile's text,** which isn't shipped. Neither the time nor the commit is in it, so a commit that changes only a plan gives the same one. Node's version isn't: it's the runner's, and slice-045c counts it.
   - **It's exact for our own code** (cl-rp1/512#4). The five outside libraries are installed by the other repo, and what they in turn use can differ there. The README says so.
   - **Always built from the repo's root:** the build writes each file's path in a comment, as seen from where it starts. Started elsewhere, the same source gave other bytes.
6. **One command, never cached.** It empties `dist/`, builds, copies, and writes `build.json` last. At under half a second there's nothing for moon to save, and nothing old for it to give back (cl-ops1/439#2). **`pnpm check` holds it by its integration test,** which builds into a folder of its own; so it's no task and no `DevCheckType`.
7. **A build knows it's one, without `build.json`** (cl-rp1/512#1): the build puts a constant in the code. With the file gone, or not read, it's `built-unknown`: refused on the shared store, and `--version` says why. Without that it would pass for an installed dalbo, and be let through.
8. **An installed dalbo mustn't ask git who it is.** Today it looks for `.git` in the folders above it, so from another repo's `node_modules` it would keep that repo's commit as its own. A built one reads `build.json`, and only the source asks git. **It gives its commit under `TEST_DALBO_STORE_DIR` too,** where the source gives zeros, so a test can hold it (cl-rp1/512#5).
9. **Whether it may touch a shared store is settled as it's built:** `landed` where its commit is on `main`'s first-parent line with nothing uncommitted in dalbo's folders, by the check there is now, **or in the lockfile** (cl-rp1/512#3). Today an installed one is let through unasked.
10. **The one that's installed is built after the land, in the main checkout** (cl-ops1/439#1). A candidate's says `not-on-main`, rightly.
11. **`pollHook` names `../dalbo.ts`,** which isn't there once built: it names the one beside it.
12. **Each run keeps the commit alone,** as now. The content's hash in each row would need a migration, and nothing asks for it yet.
13. **Work goes on from source,** as today: `pnpm dalbo` doesn't change.
14. **Read against `main` on 2026-12-24,** at `643fbf14`, and against slices 043 and 040a's candidate, `7e2828bb`. The design stands, and the contract passes. The build was tried again there, 0.13 s: `#src/…` imports are followed, none left in what it writes; laid out as Design 3 has it, it ran in a folder outside the repo. What's new since it was approved:
    - **`packages/dalbo` has its counts of code smells,** so `src/build/` and its tests add none; and `src/` holds 12 to a folder.
    - **`vite` is at 8.4.1 in `packages/limits` and the preset,** so a third at the same version is what `package-rules` asks for.
    - **Its tests take their workers from the pool,** and one that starts a build has a minute at the least.
    - **slice-043 changes `src/adapters/`,** where the ports this adds go: it starts from `main` with slice-043 on it.

### What it changes, and what that reaches

- **Changes:** `dalbo/build` (new), `dalbo/recording`, `dalbo/commands/store`, `dalbo/adapters`, `dalbo/bin`, and the catalog for `--version`.
- **Reaches:** every command's record of its run, and the refusal on the shared store.
- **Crosses:** slice-023a, in `packages/dalbo/package.json` alone; whichever lands second merges it.

### Not here

Packing and installing, slice-002e's. The scenarios run on the build, slice-045c's.

## Implementation steps

1. `RunningDalbo`, `--version`, and the two places that ask git now, from source alone.
2. The build, its content's hash, and `build.json`.
3. The integration test: built into a folder outside the repo, and run there.

## Validation

The hash's cases by unit test, over a fake folder; one integration test of the real build on the trio. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

What the build adds to `pnpm check`, and a start from source and from the build, on a quiet machine if there is one.

- **A start,** `slices` on a throwaway SQLite store, 12 each in turn, load 2: 263 ms from source and 196 ms from the build, medians.
- **The integration test of the build:** 7.9 s, ten tests, beside the unit tests and the lint.

## Verification record

| Step   | Commit     | Verified by | Came back                                           |
| ------ | ---------- | ----------- | --------------------------------------------------- |
| faults | `a6e9d755` | cl-rv1      | 15 planted in what's new, one at a time, all caught |

## What went differently from the plan, and why

- **The code is in `src/workspace/shipped/`, not `src/build/`:** `src/` is at its 12 folders.
- **What's built is `.mjs`,** so `dist/` needs no `package.json` to be read as modules.
- **`scrubCheck` is built too,** with `dalbo`, `pollHook` and `commitMsg`: it's one of dalbo's own bins.
- **A source in no checkout is refused on a shared store.** It was let through as an installed dalbo, and an installed one is a
  build now, so nothing right is left to let by.
- **A folder that's named has to be empty.** Only `dist/`, the build's own, is emptied.
- **The settings a test gives by the environment are in `src/adapters/node/testOnly.ts`,** and the usage's page in
  `src/catalog/usagePage.ts`: `node.ts` and `commands.ts` would have passed 300 lines.
- **The relay listens for a stop before it says it's there** (`src/adapters/facts.ts`), found by this slice's whole check and there
  before it: a stop that came between the two ended it with no row kept, and test R11 failed.
- **A hidden file isn't shipped, and every file that is, is hashed** (cl-vk7/505#1): a `.DS_Store` in `defaults/` was copied into the
  build and left out of its hash. Tried by hand with one there: it isn't in the build, and the hash is as without it.
- **Left for slice-002e:** `skills/dalbo-work/poll-hook.settings.json` names `bin/pollHook.ts`, which is the source's.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, and the build tried.
- **2026-12-24 (UTC), the second version:** cl-rp1/512's five and cl-ops1/439's two are in. The moon task is gone, with its cache.
- **2026-12-24 (UTC):** a yes from cl-rp1; approved by devalbo. The contract passes against `main` at `697e22f1`.
- **2026-12-24 (UTC):** read against `main` by cl-albo1, Design 14.
- **2026-12-24 (UTC):** built by cl-rv1, from `main` at `7e2828bb`.
- **Next:** cl-vk7 reviews it.
