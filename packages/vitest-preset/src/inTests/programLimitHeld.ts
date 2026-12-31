import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { beforeEach, type RunnerTestCase, TestRunner } from "vitest";
import { heldToLimit, refuseOver, STARTS } from "./programLimit.ts";

const running = () => TestRunner.getCurrentTest<RunnerTestCase | undefined>();

/** Any of the functions that start a program, and what each gives of the one it started. */
type Start = (typeof childProcess)[(typeof STARTS)[number]];

/** In every kind's run, each test that starts a program held to its limit (slice-031h, Design 9). */
for (const name of STARTS)
  // Which throws where it can't be set: a limit that nothing holds would say nothing.
  Object.defineProperty(childProcess, name, {
    value: heldToLimit<Start, ReturnType<Start>>(childProcess[name], running),
  });
syncBuiltinESMExports();

/** And every test to the most one may have (slice-031h2, Design 12). */
beforeEach(({ task }) => {
  refuseOver(task);
});
