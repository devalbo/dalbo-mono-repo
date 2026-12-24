import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { type RunnerTestCase, TestRunner } from "vitest";
import { heldToLimit, STARTS } from "./programLimit.ts";

const running = () => TestRunner.getCurrentTest<RunnerTestCase | undefined>();

/** In every kind's run, each test that starts a program held to its limit (slice-031h, Design 9). */
for (const name of STARTS)
  Object.assign(childProcess, { [name]: heldToLimit(childProcess[name], running) });
syncBuiltinESMExports();
