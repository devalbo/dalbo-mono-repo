import { execFile } from "node:child_process";
import type { join } from "node:path";
import { checkExitSchema } from "dalbo-brands";
import { fileTextSchema } from "dalbo-facts";
import type { Ran } from "#src/counts/keepCommand.ts";

/** Where it's run, and what it's told by its environment: this one's own, where it isn't said. */
interface Where {
  readonly cwd?: ReturnType<typeof join>;
  readonly env?: Readonly<typeof process.env>;
}

/** A program run to its end, all it printed kept: how a checker is started, and how this package's tests start one (slice-057o). No exit where it never ran, or ended as no check does. */
export const programRun = (
  program: ReturnType<typeof join>,
  words: readonly ReturnType<typeof join>[],
  where: Where,
): Promise<Ran> =>
  new Promise<Ran>((done) => {
    const settings = { ...where, maxBuffer: Number.POSITIVE_INFINITY };
    execFile(program, words, settings, (error, stdout, stderr) => {
      done({
        exit: checkExitSchema
          .nullable()
          .catch(null)
          .parse(error === null ? 0 : error.code),
        stdout: fileTextSchema.parse(stdout),
        stderr: fileTextSchema.parse(stderr),
      });
    });
  });
