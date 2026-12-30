import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { tempFolder } from "dalbo-vitest-preset";
import { type WriterStep, writerStepSchema } from "#tests/stress/judging/daily.contract.ts";
import type { Ran } from "#tests/stress/judging/judged.contract.ts";
import type { RunHere, Typed } from "./oneTry.ts";

/** A slice added with its writer's steps counted, for STRESS-04 (slice-031e). */

const MODULE = pathToFileURL(
  join(import.meta.dirname, "../../helpers/git/partway/killedAtAStep.ts"),
).href;
/** With an owner, it's two rows, so one left half there can be seen. */
export const adding = (name: Typed[number]): Typed => [
  "slice",
  "add",
  "--name",
  name,
  "--owner",
  "cl-d",
  "--author",
  "cl-b",
];

interface Stepped {
  readonly ran: Ran;
  readonly steps: readonly WriterStep[];
}
/** Adds a slice with its steps counted, and killed before `at` where that's given. */
export const stepped = async (run: RunHere, at: WriterStep | null): Promise<Stepped> => {
  const log = join(tempFolder("dalbo-steps-"), "steps");
  const ran = await run(adding("second"), {
    NODE_OPTIONS: `--import ${MODULE}`,
    TEST_STEPS: log,
    ...(at === null ? {} : { TEST_KILLED_AT: String(at.n) }),
  });
  const lines = readFileSync(log, "utf8").split("\n").filter(Boolean);
  const steps = lines.map((line) => {
    const [n = "", ...does] = line.split(" ");
    return writerStepSchema.parse({ n: Number(n), does: does.join(" ") });
  });
  return { ran, steps };
};
