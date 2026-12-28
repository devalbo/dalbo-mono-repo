import type { z } from "zod";
import { placeOf } from "#src/daily/testsKept/place.ts";
import { compareTests } from "#src/daily/testsKept/compared.ts";
import {
  type KeptTest,
  testNameSchema,
  type TestsCompared,
  type TestsOfFile,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { testFileSchema } from "#src/tags/tags.contract.ts";

/** Tests as `tests-kept` compares them (slice-047f), made here: none of them on disk. */

/** A unit test that every check runs, or as `level` says. */
export const kept = (
  name: z.input<typeof testNameSchema>,
  level: Readonly<Partial<Omit<KeptTest, "name">>> = {},
): KeptTest => ({
  name: testNameSchema.parse(name),
  type: "unit",
  runs: "check+",
  setup: "any",
  ...level,
});

export const inFile = (
  file: z.input<typeof testFileSchema>,
  ...tests: readonly KeptTest[]
): TestsOfFile => ({ file: testFileSchema.parse(file), tests: [...tests] });

export const compare = (was: readonly TestsOfFile[], now: readonly TestsOfFile[]): TestsCompared =>
  compareTests(was, now, placeOf);

export const NOTHING: TestsCompared = { gone: [], moved: 0, added: 0, weaker: [], fewer: [] };
