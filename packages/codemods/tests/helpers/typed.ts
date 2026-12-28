import { execFile, type ExecFileOptionsWithStringEncoding } from "node:child_process";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { z } from "zod";
import type { Workspace } from "./onFiles.ts";

/** `pnpm codemod` as it's typed (slice-064a): the program itself, in a workspace of a test's own. **Never with `--write`:** git is asked then, and no test runs git. */

const PROGRAM = join(import.meta.dirname, "../../bin/codemod.ts");

const outputSchema = defaultBranded("CodemodOutput", z.string()).schema();
type Output = Inferred<typeof outputSchema>;
type Words = readonly z.input<typeof outputSchema>[];

export interface Typed {
  /** As text: `0` or `2`. */
  readonly exit: Output;
  readonly out: Output;
  readonly err: Output;
}

/** What came of `pnpm codemod`, typed with these words at the workspace's root. */
export const typed = ({ root }: Pick<Workspace, "root">, words: Words): Promise<Typed> =>
  new Promise((done) => {
    const how: ExecFileOptionsWithStringEncoding = {
      cwd: root,
      encoding: "utf8",
      timeout: PROGRAM_LIMIT_MS,
    };
    execFile(process.execPath, [PROGRAM, ...words], how, (error, out, err) => {
      const exit = String(error === null ? 0 : error.code);
      done({
        exit: outputSchema.parse(exit),
        out: outputSchema.parse(out),
        err: outputSchema.parse(err),
      });
    });
  });

/** Its first line, which is the command that makes this run again. */
export const firstLineOf = ({ out }: Pick<Typed, "out">): Output =>
  outputSchema.parse(out.split("\n").at(0));

/** The words of a first line after `pnpm codemod`, to be typed again. */
export const wordsOf = (line: Output): Words => line.replace(/^pnpm codemod /u, "").split(" ");
