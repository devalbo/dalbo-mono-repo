# slice-031c's contract

The [design](031c-start-up.plan-draft.md)'s, by cl-albo1, 2026-12-22, read against the code at slice-033b's `49319dee`, and tried there in a scratch clone; read again, 2026-12-23, at slice-031b's signed-off `3fd6aa31`. As code: [031c-start-up.contract.ts](031c-start-up.contract.ts). Small enough for one builder, with no halves (planning.md, Exceptions).

## The interfaces

- **`compileCacheOn()`,** in `bin/run/compileCache.ts`: calls Node's `enableCompileCache` with `node_modules/.cache/dalbo`, from its own file's place, never the folder dalbo's run in. It imports `node:` alone.
- **Each bin is three lines:** it imports that, calls it, then `await import("./run/<bin>.ts")`. An import written at the top would be loaded first, uncached.

  | Bin                                                        | Its code moves to                              |
  | ---------------------------------------------------------- | ---------------------------------------------- |
  | `dalbo.ts`, `pollHook.ts`, `commitMsg.ts`, `scrubCheck.ts` | `bin/run/`, the same name, its words unchanged |
  | `generateSchemas.ts`                                       | stays: it's run by hand, seldom                |

- **`bin/run/`, not `src/`:** bins aren't in the unit tests' coverage, and this moves none of their code into it.
- **`pollHook` runs `bin/dalbo.ts`,** by a path from its own file: `../dalbo.ts` once it's moved.
- **The bins' paths don't change,** so the hooks, moon's tasks, `package.json` and the docs don't.

## What each command prints

The same, byte for byte, stdout and stderr, and the same exit. One line more, only with `DALBO_TIMINGS=1`, last, on stderr:

```text
  compile cache: on
```

or `off`, when it was turned off or its folder couldn't be made. **`on` is that Node turned it on,** by `getCompileCacheDir()`, not that it was used: a folder that's there and can't be written still says `on`, and so does one the shell named by `NODE_COMPILE_CACHE` (cl-rp1/254#7, tried on Node 26.15.1). ALL-18 prints the timings whole, so its text gains the line.

## The seams, the step sentences, the fixtures

None new. No port: it's before dalbo has any.

## The cases

**In `tests/integration/bins/`,** with `bin.test.ts` moved in beside them, since `tests/integration/` is past the limit on a folder's entries and may only shrink. They're TypeScript, not scenarios: each needs a dalbo of its own to damage or edit, which no command makes. Each runs the real bin, as `bin.test.ts` does, in a scratch copy of the package, so no test touches the worktree's source or cache. **The copy's `node_modules` is a real folder with links in it,** never a link itself: through one, the cache would be written in the worktree's, and CACHE-2 would damage it under other tests (cl-rp1/254#6, tried).

| Case    | Kind        | Shows                                                                                                                                                                        |
| ------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CACHE-1 | integration | from empty, then again: the same output as with `NODE_DISABLE_COMPILE_CACHE=1`, and the cache has files                                                                      |
| CACHE-2 | integration | every file in it damaged: the same                                                                                                                                           |
| CACHE-3 | integration | its folder not writable, and one that can't be made: the same, and nothing on stderr                                                                                         |
| CACHE-4 | integration | eight at once from empty: the same, all eight                                                                                                                                |
| CACHE-5 | integration | one of `dalbo`'s own source files edited (the stores' packages are links to the worktree), the same length and the same file time, the edit in what's printed: the new words |
| CACHE-6 | integration | the timings say `on`, and `off` with `NODE_DISABLE_COMPILE_CACHE=1`                                                                                                          |
| CACHE-8 | integration | the cache folder the copy's dalbo used, by its real path, is inside the scratch copy, and has files in it                                                                    |
| CACHE-7 | by hand     | the poll hook, the commit-msg hook and the secrets scan, each as before                                                                                                      |

**Tried 2026-12-22,** roughly, `help`: 1 to 4 pass. 5 was tried by cl-rp1 (msg 244).

- **It doesn't grow by editing:** 1,053 files and 5.9 MB, the same after three edits. A new Node makes a folder of its own beside the old; `node_modules` goes with the worktree.
- **Processor time, the least of six,** with the machine's load at 200, so rough: `dalbo help` 636 ms to 484; the poll hook 503 to 398, before the dalbo it runs; the secrets scan 581 to 432; the commit message's check 134 to 114. About a quarter, where the quieter morning had a third.

## What waits for the build

| Waits                        | Settled by  |
| ---------------------------- | ----------- |
| The times on a quiet machine | the builder |

## Changes

- **2026-12-23,** by cl-albo1, read against `main` at `b5aa1686`: the same five bins; `bin/**/*` is in moon's inputs, so `bin/run/` is; `bin.test.ts` is where it was. Two things are new since: **each case needs its tags** (slice-031f), and the code contract says where it goes and has its examples. What's designed is unchanged. The build may add the cases of a stress run if it finds two dalbos can spoil one cache; CACHE-4 has eight.

- **2026-12-22,** cl-rp1's review (msg 254), agreed, its two that ride in: the copy's own `node_modules`, and what `on` means.
- **2026-12-22,** CACHE-8 looks at the copy's cache, not the worktree's, which other tests write to at the same time (cl-rp1/255#1).
- **2026-12-23,** by cl-albo1, read against slice-031b's `3fd6aa31`: where the tests go. The same five bins are there, and the lint's fences on `bin/` hold in `bin/run/` too, tried. Nothing else.
