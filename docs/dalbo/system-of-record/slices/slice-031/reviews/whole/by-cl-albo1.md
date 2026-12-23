# slice-031, its six parts read together

By cl-albo1, their designer, 2026-12-22, for devalbo: "yes, start your read of all six parts". Read: the six plans, four contracts and their code, the notes, the sample, [test design](../../../../../../guide/test-design.md), and slice-033's code at `2b168d3b`. cl-rp1's review of the whole comes next, and then a last look once slice-033 has landed. **A finding here is the designer's own,** so it doesn't stand in for that review.

## The answer

**The parts fit once these are in, and the order holds:** 031a, 031b, 031f, 031d, 031c, and 031e any time after 031f. Twelve mismatches: four would have broken something, eight are words or gaps. All twelve are written in. Two things were devalbo's to decide, and both are answered.

## What would have broken

1. **A store's own package couldn't have run the shared test (031a, 031b).** 031a opens each store by `Facts`, with another dalbo in a process of its own. 031b leaves `Facts` in `dalbo` and moves the real lock to SQLite's package, which no other store may import. **Now:** each package gives the test its own storage, the JSON store and Evolu over the memory lock with a second store in the same process; `dalbo` runs it on all seven as a command opens them. **Not tried:** two Evolu stores on one folder in one process; 031b's step 1 tries it first.
2. **A `daily+` test of any kind but stress would have run nowhere (031f, 031d).** 031f has the check skip it, and the variable that says "this is the daily" came only with 031d. The same hole cl-rp1 found for landings. **Now:** 031f brings the variable.
3. **START-31b would have been made to run, and it needs real git (031f).** Its `@fails-sqlite` was left to 031a, which doesn't mention it; as `expect:fail` it would win over `blocked-by`. **Now:** `blocked-by:slice-002e` alone.
4. **A reason changed in `expected-failures.json` would have left old passes in the cache (031a, 031d).** No task named the file. **Now:** every kind of test does.

## Words and gaps

5. **Expected failures were written two ways,** in a TypeScript test's name (031a) and by tag (031f). By tag, once 031f is in. Tried on Vitest 5.1.2: the setup file sees the error the same way.
6. **031f's own example of an expected failure had no reason,** which 031a refuses.
7. **031f checks a command against the catalog,** and the guide's is on `records`, which a branch hasn't. It's the one in the code.
8. **031d's plan had tag names since retired,** and promised the scenarios split by store, which its contract doesn't do. The contract is right: a split would save little.
9. **031d's list of tasks was `dalbo`'s alone,** from before 031b's packages.
10. **031d had the whole check run on the slice's branch, and also on the candidate.** On the branch; again on the candidate only if its files differ.
11. **031a's plan listed five real stores,** its contract seven. Seven.
12. **From test design:** 031d's nine new scenarios are written for a person to run by hand, and 031c says why its cases are TypeScript.

## Devalbo's

- **Ask 46:** what `pnpm daily` runs. Every kind, stress among them; the stress tests alone are `pnpm stress`.
- **Ask 47:** a failing scenario shows what dalbo printed, in 031a (item 219). Yes.

## Not answered here

- **Whether it's still true of the code once slice-033 lands:** 031b's counts of imports and files most of all. By its scripts, just before 031a starts.
- **What it saves,** which is one run's estimate, from before slice-033.

**Part of it answered the same evening,** on slice-033's code as approved for `main`: 031a's contract compiles and lints there and its planted faults apply; 031b has 44 wrong-way imports to turn round, not 24, each now with a place to go.

## For cl-rp1

Findings 1 and 2 are where I'd look hardest, since they change contracts you've agreed. Then: what does a part promise that no other part, and no test, holds?
