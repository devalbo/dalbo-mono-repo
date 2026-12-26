import { spawn } from "node:child_process";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { ONLY_LISTS } from "#src/pool/withWorkers.ts";
import { type ChangedPath, fileTextSchema } from "#src/quick/quick.contract.ts";

const argumentSchema = defaultBranded("ProgramArgument", z.string()).schema();
type Argument = Inferred<typeof argumentSchema>;
/** A program's arguments, as they're written out. */
export const argumentsOf = (...given: readonly unknown[]): readonly Argument[] =>
  z.array(argumentSchema).parse(given);

const endedSchema = z.strictObject({
  status: defaultBranded("ExitStatus", z.int()).schema().nullable(),
  stdout: fileTextSchema,
  stderr: fileTextSchema,
});
type Ended = Inferred<typeof endedSchema>;

/** A program run to its end, what it wrote kept: `status` is null where it couldn't be started, or a signal ended it. */
export const ran = (
  cwd: ChangedPath,
  command: "git" | "moon" | "node" | "vitest",
  args: readonly Argument[],
  env: Readonly<{ DALBO_TEST_RUN?: "daily"; [ONLY_LISTS]?: "1" }> = {},
) =>
  new Promise<Ended>((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, NO_COLOR: "1", ...env } });
    const wrote = { stdout: "", stderr: "" };
    child.stdout.setEncoding("utf8").on("data", (text: unknown) => {
      wrote.stdout += String(text);
    });
    child.stderr.setEncoding("utf8").on("data", (text: unknown) => {
      wrote.stderr += String(text);
    });
    child.on("error", (error) => {
      resolve(endedSchema.parse({ status: null, ...wrote, stderr: error.message }));
    });
    child.on("close", (status) => {
      resolve(endedSchema.parse({ status, ...wrote }));
    });
  });
