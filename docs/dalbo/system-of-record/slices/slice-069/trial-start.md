# The trial's start: what cl-albo1 met in setting it up, for its builder

2026-12-30, 14:08 to 14:10 UTC. **Not the trial:** no fault was planted, and nothing was timed. The computer's load was over 40, from others' checks. All of it was in a throwaway clone, which isn't handed on: the builder makes their own.

1. **It installs:** 10.2.0 of `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, exact, as `devDependencies` of `packages/shared-dalbo-folder` in a clone at `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`, with `--ignore-scripts`. It took seconds.
2. **It fails at first, on our side.** Its copy of the package is in a folder it names `sandbox-` and a few letters, some of them capitals. `withWorkers.ts` names a suite by its folder, and refuses a capital. In the clone I changed one line, `nameSchema.parse(basename(root).toLowerCase())`, and it ran. **In the repo that would be a change of ours:** the package's own name, from its `package.json`, would be better.
3. **Then its dry run ends 0:** 4 of 99 files, 341 faults to plant, and our 136 unit tests pass in its copy, in 4 seconds. `packageConfig` and `#src/` both work there.
4. **With `HOME` a new folder,** all it left there was an empty `Library/Application Support`. Nothing was left running, and its copy was gone.
5. **The settings:** [stryker.config.json.txt](stryker.config.json.txt), one process, and no `dashboard` reporter. Run by `node_modules/.bin/stryker run`, `--dryRunOnly` for the above.

**So of the plan's table, the fifth row is half answered:** it works with our setup, by that one line. Whether it says the same as a fault planted by hand isn't tried, nor is any other row.
