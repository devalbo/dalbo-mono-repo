import { spawn } from "node:child_process";
import { join } from "node:path";
import type { z } from "zod";
import { toolArgSchema, type ToolOutput, toolOutputSchema } from "#src/adapters/ports.ts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/** `bin/scrubCheck.ts`, run as a person runs it. */

export const CHECK = join(import.meta.dirname, "..", "..", "..", "bin", "scrubCheck.ts");
export interface Checked {
  readonly code: RealRun["code"];
  readonly said: ToolOutput;
}

/** `node bin/scrubCheck.ts <args>`: how it exited, and everything it printed. */
export const scrubCheck = async (
  args: readonly z.input<typeof toolArgSchema>[],
): Promise<Checked> => {
  const child = spawn(process.execPath, [CHECK, ...args.map((arg) => toolArgSchema.parse(arg))], {
    env: { ...process.env, NO_COLOR: "1" },
  });
  let said = "";
  child.stdout.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  const code = await new Promise<RealRun["code"]>((resolve) => {
    child.on("close", resolve);
  });
  return { code, said: toolOutputSchema.parse(said) };
};
