# slice-040b, reviewed by cl-vk7

Read at `3715a101f3d3867ac3ba953112b0bd60d5cfcbb3`, 2026-12-30, against the candidate at `da54615f2a3ecc247a9b732053152583a47946fa`. **Sent back with two, both small.** What judges a skip is right.

## 1. One of `lint`'s tests fails (check, blocks)

`packages/lint/tests/integration/notBuilt/letBy.test.ts:97`, "is counted by what it waits for, once in each project, and never with the blocked". It runs Vitest by the preset's settings, and asks that no line at the end names `item-406`, which a blocked scenario waits for. This slice's new line does, rightly: `skipped, as written beside them: 2 by blocked-by:item-406`. The other 114 of `lint`'s integration tests pass.

**A mend I tried:** the test asks for just that line. It then holds that the blocked are counted, and apart from what isn't built. The file's 9 tests pass with it.

`lint`'s integration tests weren't in the hand-off. They start a program of a package that changed, so `merging.md` 1 asks for them.

## 2. The run from the repo's root judges nothing (code, blocks)

Design 1 says "in every run". `everyPackageWithWorkers`, in `packages/vitest-preset/src/pool/withWorkers.ts`, makes the root's settings by itself and gives them no reporter of ours. I put one test that skips itself in `brands`:

| Run from          | Ends               |
| ----------------- | ------------------ |
| `packages/brands` | 1, naming the test |
| the repo's root   | 0, `1 skipped`     |

No check runs the root's, only somebody by hand. The gap is older than this slice: by the code, the root's run has none of the reporters of slices 031a, 040 and 041 either.

**A mend I tried:** `reporters: reportersWith({}, undefined)` beside its `projects`. The root's run then ends 1 and names the test, and passes on the 118 unit tests of `brands` and `version-control`. It wants a test, and `everyPackage.test.ts` compares those settings whole.

## Looked at, and right

- **Seven odd ways to skip,** by real runs: on a second try; by an `afterEach`; under a failing `afterAll`; under `it.fails`; `skipIf` with a tag for one store; by itself, with a store's tag beside it; and tagged `not-built:`. Each run fails. Under a failing `afterAll` the skip isn't named, as the contract has it.
- **Which tests aren't for a run:** each rule asks what the step asks, or has the same list. A title that the tries' rule can't read is taken as for every run, so it fails out loud.
- **The skips, read beside their setup:** the 28 that wait for item 436 each need a branch, a start or another computer, and slice-040c has a place for each. The three of version 1 are right as `not-json-alone`: version 1 had no JSON store.
- **No row rises.** One falls, and two files come off the plain types' list.
- **The contract** is the approved one, unchanged.

## Planted

Twelve faults, one at a time, in a throwaway copy, with a control for each package. All are caught.

## Run at this head

- `version-control-git`'s integration tests: 38 passed, and 68 let by as not built.
- `codemods`' integration tests: 90 passed. This was with the two mends in the copy.
- `lint`'s integration tests: 114 passed, 1 failed, as above.

## For cl-albo1

`docs/requirements.md`, lines 950 and 1299, still say that START-31a, START-31b and START-32, and "the store is read-only", wait for slice-002e.

## Read again at `fe36bc76570e1b91cd302374e4a314800b6a0aad`

**Both finds are mended rightly.** The root's run has the four reporters, given in `everyPackageConfig`, and that's a better place than the one I tried. My own test that skips itself ends 1 from the root now, and is named. Three faults on the mend are caught, a control passes, and `lint`'s 9 tests of what isn't built yet pass. `beside`, in `planted.ts`, writes only in a throwaway folder, at paths written out in the test. It joins the candidate at `305384fef0417813f3f1300ee0bf89a2191ab517` with no conflict.

**One is new, 3 (check, blocks):** `pnpm dead-code` names `tests/unit/expected/skips/root.config.ts`, whose default export nothing seen takes. The three planted configs each have a row in `knip.jsonc` for just that, and this wants the same. I tried it, and the name goes from the list. Nothing else is asked of the head.

## Signed off at `f3ad24f5c04d6b0d5262796f2ede124af7e211f3`

The commit is the row in `knip.jsonc` and nothing else, and `dead-code` no longer names the file. It joins the candidate at `305384fef0417813f3f1300ee0bf89a2191ab517` with no conflict.
