import { chmod, cp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { text } from "node:stream/consumers";
import { Worker } from "node:worker_threads";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Workspace } from "./onFiles.ts";

/**
 * `pnpm codemod` as it's typed (slice-064a): the program itself, copied into a workspace of a test's own, since it changes the repo it's in. **With
 * `--write`,** what isn't committed is asked of a stand-in put first on the `PATH`, since no test runs git.
 */

const PACKAGE = join(import.meta.dirname, "../..");
const COPIED = ["bin", "src", "package.json"];

const outputSchema = defaultBranded("CodemodOutput", z.string()).schema();
type Output = Inferred<typeof outputSchema>;
type Words = readonly z.input<typeof outputSchema>[];

export interface Typed {
  /** As text: `0` or `2`. */
  readonly exit: Output;
  readonly out: Output;
  readonly err: Output;
}

/** The program in the workspace, where it's looked for: `packages/codemods`, with what's installed for it. */
const programIn = async (root: Workspace["root"]): Promise<z.input<typeof outputSchema>> => {
  const home = join(root, "packages/codemods");
  await mkdir(home, { recursive: true });
  await Promise.all(
    COPIED.map((name) => cp(join(PACKAGE, name), join(home, name), { recursive: true })),
  );
  await rm(join(home, "node_modules"), { force: true });
  await symlink(join(PACKAGE, "node_modules"), join(home, "node_modules"));
  return join(home, "bin/codemod.ts");
};

/** Says that one file is ignored, whatever it's asked, and keeps the words it was asked in. */
const standIn = (ignored: Words[number]) => `#!/usr/bin/env node
require("node:fs").writeFileSync(__dirname + "/asked.txt", process.argv.slice(2).join("\\n"));
process.stdout.write("!! ${ignored}\\0");
`;
export interface StoodIn {
  /** The folder to be first on the `PATH`. */
  readonly folder: Words[number];
  readonly asked: () => Promise<Words>;
}
/** A stand-in for version control beside the workspace's packages, by which `ignored` isn't committed. */
export const ignoring = async (
  { root }: Pick<Workspace, "root">,
  ignored: Words[number],
): Promise<StoodIn> => {
  const folder = join(root, "stand-in");
  await mkdir(folder);
  await writeFile(join(folder, "package.json"), '{ "type": "commonjs" }');
  await writeFile(join(folder, "git"), standIn(ignored));
  await chmod(join(folder, "git"), 0o755);
  return {
    folder,
    asked: async () => {
      const words = await readFile(join(folder, "asked.txt"), "utf8");
      return words.split("\n");
    },
  };
};

/** What came of `pnpm codemod`, typed with these words. In a thread, which ends with the test's own process: nothing is left running. */
export const typed = async (
  { root }: Pick<Workspace, "root">,
  words: Words,
  stoodIn?: StoodIn,
): Promise<Typed> => {
  const program = await programIn(root);
  const PATH = [stoodIn?.folder ?? [], process.env.PATH ?? ""].flat().join(delimiter);
  const env = { ...process.env, PATH };
  const thread = new Worker(program, { argv: [...words], env, stdout: true, stderr: true });
  const ended = new Promise<Output>((done, failed) => {
    thread.once("exit", (code) => {
      done(outputSchema.parse(String(code)));
    });
    thread.once("error", failed);
  });
  const [out, err, exit] = await Promise.all([text(thread.stdout), text(thread.stderr), ended]);
  return {
    exit,
    out: outputSchema.parse(out),
    err: outputSchema.parse(err),
  };
};

/** Its first line, which is the command that makes this run again. */
export const firstLineOf = ({ out }: Pick<Typed, "out">): Output =>
  outputSchema.parse(out.split("\n").at(0));

/** The words of a first line after `pnpm codemod`, to be typed again. */
export const wordsOf = (line: Output): Words => line.replace(/^pnpm codemod /u, "").split(" ");
