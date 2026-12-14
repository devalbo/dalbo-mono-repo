# dalbo-vitest-preset

The Vitest settings every package's tests share, so a package's `vitest.config.ts` is one line:

```ts
import { packageConfig } from "dalbo-vitest-preset";

export default packageConfig(import.meta.dirname);
```

It reads the package's package.json (`name`, `coverageMinimum`, `coverageExclusions`) and gives the **unit run**: `tests/unit/` alone, with coverage over `src/` held at the package's minimum on every
measure, into `.check/coverage/`. **Only unit tests count toward coverage.** Every other kind runs apart, from a folder of its own, one file at a time, with none:
`packageIntegrationConfig` for `tests/integration/`, `packagePropertyConfig` for `tests/property/`. Each run writes a JSON report of its tests to `.check/numbers/<kind>-tests.json`, which the dailies
count by kind.

A file left out of coverage is listed in `coverageExclusions`, and needs devalbo's approval, with why.

**Where it came from:** bfg-mono-repo's `@brute-force-games/vitest-preset`, at `7ce6e0d`, copied and cut to what dalbo uses (devalbo, 2026-12-13: "i'm cool with adopting bfg monorepo patterns
wholesale to expedite things"; "copy the preset in, you build it"): no DOM, stories, worker pool or blob reports; property tests a kind of a package's own, not a package of their own. slice-014.
