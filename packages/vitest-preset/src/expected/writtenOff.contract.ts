import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type reportLineSchema,
  type TestTag,
  testFileSchema,
  testTagSchema,
} from "#src/tags/tags.contract.ts";

/**
 * slice-040: a test skipped where it's written, refused at a run's end unless a tag says why. By cl-albo1, 2026-12-23. In
 * `packages/vitest-preset/src/expected/`, beside `expectedFailures.ts`, which moves there, and asked of Vitest as that is.
 */

/** A test's full name, as Vitest gives it: its `describe`s, then its own. */
export const testNameSchema = defaultBranded("TestFullName", z.string().min(1)).schema();
/** A collected test that's skipped where it's written, or `todo`: its own or its `describe`'s. */
export const writtenOffSchema = z.strictObject({
  file: testFileSchema,
  test: testNameSchema,
  mode: z.enum(["skip", "todo"]),
  tags: z.array(testTagSchema),
});
export type WrittenOff = Inferred<typeof writtenOffSchema>;

/**
 * Whether a run was asked for some of its tests only: by a name, a line, or a tag beyond those every run is told to skip.
 * Vitest gives each test such a run leaves out the mode `skip`, as `it.skip` does, and nothing tells them apart
 * (cl-rp1/382#1, by reading), so it's judged in a run with no filter alone, as `pnpm check`'s are.
 */
export const runAskedSchema = z.enum(["every-test", "some-by-a-filter"]);
export type RunAsked = Inferred<typeof runAskedSchema>;

/**
 * None where the run was filtered. Else a line for each with none of `skippedBy`, the tags Vitest is told to skip; any line fails the run:
 * `  <file> > <test>: skipped with no tag that says why. Give it one (blocked-by:<slice>, …), or take the skip off`.
 */
export type WrittenOffRefused = (
  asked: RunAsked,
  tests: readonly WrittenOff[],
  skippedBy: ReadonlySet<TestTag>,
) => readonly Inferred<typeof reportLineSchema>[];
