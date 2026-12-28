import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-047g: the kinds of test, five in one list; the runs of Vitest there are, each of one kind; what a seam's test says it joins; and
 * the steps `quick` takes that aren't checks. By cl-albo1, 2026-12-26. In `packages/vitest-preset/src/tags/`; the last part goes beside slice-047a's list.
 */

/** Every kind of test, once. In place of `main`'s `testTypeSchema`, which has `seams` too. No test is `e2e` yet. */
export const testTypeSchema = defaultBranded(
  "TestType",
  z.enum(["unit", "property", "integration", "e2e", "stress"]),
).schema();
export type TestType = Inferred<typeof testTypeSchema>;
export type TestTypeWord = z.input<typeof testTypeSchema>;

/** The kinds that are a folder of their own under a package's `tests/`: what the fences, `quick`'s edited tests and a task's inputs go by. */
export const kindWithFolderSchema = testTypeSchema.exclude(["e2e", "stress"]);

/**
 * A run of Vitest, by its config's name: `vitest.config.ts` is `unit`, `vitest.<run>.config.ts` the rest. In place of slice-047a's
 * `dailyKindSchema`, without `seams`. **It isn't a kind:** `scenarios` is a run, and its tests are integration tests.
 */
export const vitestRunSchema = defaultBranded(
  "VitestRun",
  z.enum(["unit", "property", "integration", "scenarios", "stress"]),
).schema();
export type VitestRunWord = z.input<typeof vitestRunSchema>;

/** Which kind each run's tests are, where no tag of a test's own says otherwise. A run left out doesn't compile. `e2e` has no run yet. */
export const KIND_OF_RUN: Readonly<Record<VitestRunWord, TestTypeWord>> = {
  unit: "unit",
  property: "property",
  integration: "integration",
  scenarios: "integration",
  stress: "stress",
};

/**
 * The value of `@joins:`, a new group of tag: the two that must agree, as `checkpoints+its-fake`. Each a package's folder, a port, or
 * something outside, as `git`. **In the alphabet's order,** so a pair has one name and a filter finds all of it. One on each test, from its
 * file, its `describe` or itself; never two, which `TAG_SAID_TWICE` has already.
 */
export const joinsValueSchema = defaultBranded(
  "JoinsTagValue",
  z
    .string()
    .regex(
      /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\+[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u,
      shownWords("two that must agree, as dalbo+store-sqlite"),
    )
    .refine(
      (pair) => {
        const [one = "", other = ""] = pair.split("+");
        return one < other;
      },
      { error: shownWords("two different names, in the alphabet's order") },
    ),
).schema();
export type JoinsValue = Inferred<typeof joinsValueSchema>;

/** What `test-tags` says more of. */
export const joinsFaultSchema = defaultBranded(
  "JoinsFault",
  z.enum([
    /** A test under `tests/integration/pairs/` that names no pair. */
    "PAIR_NOT_NAMED",
    /** One that names a pair from anywhere else, where nobody looks for it. */
    "PAIR_OUT_OF_PLACE",
  ]),
).schema();

/** A moon task `quick` needs and nobody reads: not a check, so it's in no row, no command's list and no `dev-checks.json`. */
export const quickStepSchema = defaultBranded("QuickStep", z.enum(["contract"])).schema();
export type QuickStep = Inferred<typeof quickStepSchema>;

/**
 * What a package promises, as text to be hashed. **It doesn't fail where it can't tell:** its types can't be written out, an export can't,
 * or its entry throws as it loads. `cannot-tell` then hashes the package's source and the `contract.sum` of each package it uses, since
 * what it promises can change through one of those with its own source the same (cl-vk7/564#1, cl-rp1/640#2). `why` is written to
 * `.check/contract.why`, empty where it could tell, an output of the task as the sum is, so `quick` can say it from the cache too.
 */
export type ContractText =
  | { readonly is: "written"; readonly text: ShownWords }
  | {
      readonly is: "cannot-tell";
      readonly source: ShownWords;
      readonly usedSums: readonly ShownWords[];
      readonly why: ShownWords;
    };
