import { defaultBranded, shownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-047g: the kinds of test, five in one list; the runs of Vitest there are, each of one kind; what a seam's test says it joins; and
 * the steps `quick` takes that aren't checks (`quickStepSchema`, beside slice-047a's words; `ContractText`, in `quick`'s contract). By cl-albo1, 2026-12-26.
 */

/** Every kind of test, once. In place of `main`'s `testTypeSchema`, which has `seams` too. `e2e` is dalbo installed in another repo, and used (slice-078). */
export const testTypeSchema = defaultBranded(
  "TestType",
  z.enum(["unit", "property", "integration", "e2e", "stress"]),
).schema();

export type TestTypeWord = z.input<typeof testTypeSchema>;

/** The kinds that are a folder of their own under a package's `tests/`: what the fences, `quick`'s edited tests and a task's inputs go by. */
export const kindWithFolderSchema = testTypeSchema.exclude(["e2e", "stress"]);

/**
 * A run of Vitest, by its config's name: `vitest.config.ts` is `unit`, `vitest.<run>.config.ts` the rest. In place of slice-047a's
 * `dailyKindSchema`, without `seams`. **It isn't a kind:** `scenarios` is a run, and its tests are integration tests.
 */
export const vitestRunSchema = defaultBranded(
  "VitestRun",
  z.enum(["unit", "property", "integration", "scenarios", "e2e", "stress"]),
).schema();
export type VitestRunWord = z.input<typeof vitestRunSchema>;

/** Which kind each run's tests are, where no tag of a test's own says otherwise. A run left out doesn't compile. */
export const KIND_OF_RUN: Readonly<Record<VitestRunWord, TestTypeWord>> = {
  unit: "unit",
  property: "property",
  integration: "integration",
  scenarios: "integration",
  e2e: "e2e",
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

/** A slice's number, as a tag has it. */
export const SLICE = String.raw`\d{3}[a-z0-9]*`;
/** What a test waits for: a slice or a backlog item. */
const WAITED_FOR = new RegExp(`^(?:slice-${SLICE}|item-[1-9]\\d*)$`, "u");
export const waitedForSchema = defaultBranded(
  "WaitedForValue",
  z.string().regex(WAITED_FOR, shownWords("slice-002e, or item-12")),
).schema();
