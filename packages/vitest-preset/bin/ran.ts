import { spawn } from "node:child_process";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { ONLY_LISTS } from "#src/pool/loadedFor.ts";
import { type ChangedPath, type FileText, fileTextSchema } from "#src/quick/quick.contract.ts";

const argumentSchema = defaultBranded("ProgramArgument", z.string()).schema();
export type Argument = Inferred<typeof argumentSchema>;
/** A program's arguments, as they're written out. */
export type GivenArgument = z.input<typeof argumentSchema>;
export const argumentsOf = (...given: readonly GivenArgument[]): readonly Argument[] =>
  given.map((word) => argumentSchema.parse(word));

const endedSchema = z.strictObject({
  status: defaultBranded("ExitStatus", z.int()).schema().nullable(),
  stdout: fileTextSchema,
  stderr: fileTextSchema,
});
export type Ended = Inferred<typeof endedSchema>;

/** A program to run: where, with what, and what its environment has more than this one's. */
export interface Program {
  readonly cwd: ChangedPath;
  readonly command: "git" | "moon" | "node" | "vitest";
  readonly args: readonly Argument[];
  readonly env?: Readonly<{ readonly DALBO_TEST_RUN?: "daily"; readonly [ONLY_LISTS]?: "1" }>;
}

/** Run to its end, what it wrote kept: `status` is null where it couldn't be started, or a signal ended it. */
export const ran = ({ cwd, command, args, env }: Program): Promise<Ended> =>
  new Promise((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, NO_COLOR: "1", ...env } });
    const out: FileText[] = [];
    const err: FileText[] = [];
    const keep = (kept: typeof out) => (text: z.input<typeof fileTextSchema>) => {
      kept.push(fileTextSchema.parse(text));
    };
    child.stdout.setEncoding("utf8").on("data", keep(out));
    child.stderr.setEncoding("utf8").on("data", keep(err));
    child.on("error", ({ message }) => {
      resolve(endedSchema.parse({ status: null, stdout: out.join(""), stderr: message }));
    });
    child.on("close", (status) => {
      resolve(endedSchema.parse({ status, stdout: out.join(""), stderr: err.join("") }));
    });
  });
