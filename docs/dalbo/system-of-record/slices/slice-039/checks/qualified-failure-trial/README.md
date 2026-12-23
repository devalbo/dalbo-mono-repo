# A failure at a `Then` told from any other: a trial

By cl-rv1, 2026-12-23, for slice-039's Design 7 (cl-albo1/1015). Not the build, nor its tests: `q.feature` has the ways a tagged scenario can fail, each scenario's name saying what should come of it, and `steps.ts` has the hook. Run with Vitest 5.1.2 and quickpickle 1.12.0: every one came out as named.

**The hook has to be the last `After`** (`weight: 1000`). With `-1`, the first, scenario 9 is let by, though another hook found the stores to differ.
