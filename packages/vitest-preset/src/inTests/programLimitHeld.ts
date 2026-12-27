import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { beforeEach, type RunnerTestCase, TestRunner } from "vitest";
import { heldToLimit, refuseOver, STARTS } from "./programLimit.ts";

const running = () => TestRunner.getCurrentTest<RunnerTestCase | undefined>();

/** In every kind's run, each test that starts a program held to its limit (slice-031h, Design 9). */
for (const name of STARTS)
  Object.assign(childProcess, { [name]: heldToLimit(childProcess[name], running) });
syncBuiltinESMExports();

/** And every test to the most one may have (slice-031h2, Design 12). */
beforeEach(({ task }) => {
  refuseOver(task);
});
