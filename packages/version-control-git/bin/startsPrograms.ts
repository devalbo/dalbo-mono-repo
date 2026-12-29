import { spawn } from "node:child_process";
import type { Inferred } from "dalbo-brands";
import { programExitSchema, programSaidSchema, type StartsProgram } from "dalbo-version-control";

/** Every variable a program is given, the session's own where they're wanted. */
export type Variables = Readonly<typeof process.env>;

type Said = Inferred<typeof programSaidSchema>;
/** All that a stream gave, once it has ended: put together before it's read, since a letter can come in two parts. */
interface Gathered {
  readonly add: (part: Buffer) => void;
  readonly text: () => Said;
}
const gathers = (): Gathered => {
  const parts: Buffer[] = [];
  return {
    add: (part) => {
      parts.push(part);
    },
    text: () => programSaidSchema.parse(Buffer.concat(parts).toString("utf8")),
  };
};

/** What a program that was ended from outside is said to have ended with, having no exit of its own. */
const ENDED_BY_ANOTHER = 1;
/** Programs started for real, for the checks and for this package's own suite: dalbo has its own way, with its timings (slice-066). Nothing here ends one that's slow. */
export const startsPrograms =
  (env: Variables): StartsProgram =>
  ([program, ...words], cwd, input) =>
    new Promise((resolve, reject) => {
      const child = spawn(String(program), words, { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
      const [out, err] = [gathers(), gathers()];
      child.stdout.on("data", out.add);
      child.stderr.on("data", err.add);
      child.on("error", reject);
      // One that ends without reading what it's given has said why by its exit.
      child.stdin.on("error", () => {});
      child.stdin.end(input ?? "");
      child.on("close", (code) => {
        const exit = programExitSchema.parse(code ?? ENDED_BY_ANOTHER);
        resolve({ code: exit, stdout: out.text(), stderr: err.text() });
      });
    });
