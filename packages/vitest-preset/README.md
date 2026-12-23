# dalbo-vitest-preset

The Vitest settings every package's tests share, so a package's `vitest.config.ts` is one line:

```ts
import { packageConfig } from "dalbo-vitest-preset";

export default packageConfig(import.meta.dirname);
```

It reads the package's package.json (`name`, `coverageMinimum`, `coverageExclusions`) and gives the **unit run**: `tests/unit/` alone, with coverage over `src/` held at the package's minimum on every
measure, into `.check/coverage/`. **Only unit tests count toward coverage.** Every other kind runs apart, from a folder of its own, its files together (one at a time until slice-022a), with none:
`packageIntegrationConfig` for `tests/integration/`, `packagePropertyConfig` for `tests/property/`. Each run writes a JSON report of its tests to `.check/numbers/<kind>-tests.json`, which the dailies
count by kind.

**No test may be expected to fail** (slice-031a; `expectedFailures.ts`): every run asks Vitest of each test it collected, and one
marked, by `it.fails`, an option, or its `describe`'s, skipped or not, fails the run, named with its file.

A file left out of coverage is listed in `coverageExclusions`, and needs devalbo's approval, with why.

**A test's temp folder** is `tempFolder("<prefix>-")`: made under the system's temp folder, and removed at its file's end by
`tempCleanup.ts`, the setup file every kind's run takes, each folder inside made writable first; a removal that fails
fails the file, saying which. **A run's own setup files are added to it,** never put in its place: `settingsOf` adds them, and a run with
`projects` of its own gives each `setupFilesWith(…)` (slice-031a). The lint refuses `mkdtemp` in a package's `tests/` (slice-022a, A13). **A test's own
timings:** `stopwatch()` times each step it's given, and `keepTimings` writes them to `.check/numbers/timings/<file>.json`,
a file per test file, never asserted on (slice-022a, Designs 1 and 4).

**Property tests' seed:** `generated(cases, check)` runs a check a case a seed, from `DALBO_SEED` or 1, and names the seed
that fails, so `DALBO_SEED=<seed>` runs it first; `generatedAsync` for a check that waits; `seededRandom` alone. A package
runs its property tests by the tag `property` in its `moon.yml` (`.moon/tasks/property.yml`; slice-022c, Design 3).

**Where it came from:** bfg-mono-repo's `@brute-force-games/vitest-preset`, at `7ce6e0d`, copied and cut to what dalbo uses (devalbo, 2026-12-13: "i'm cool with adopting bfg monorepo patterns
wholesale to expedite things"; "copy the preset in, you build it"): no DOM, stories, worker pool or blob reports; property tests a kind of a package's own, not a package of their own. slice-014.
