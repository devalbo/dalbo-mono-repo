import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { defaultBranded, shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { z } from "zod";
import type { Checker } from "#src/checkers/checkers.ts";
import type { PackageKnown } from "#src/counts/approvedLists.ts";
import type { Ran } from "#src/counts/keepCommand.ts";
import { programRun } from "./programRun.ts";

/** Each checker's program run at a root for what it counts, by `counts:keep` and `lists:today` (slices 023h and 047d). */

type Root = ReturnType<typeof process.cwd>;

/** The folder `tests-kept` keeps its own records in: here only its counts are wanted, so it's one of its own, gone once it has ended. */
const ownFolderOf = ({ root }: Checker) =>
  root === "word-after-its-folder" ? [mkdtempSync(join(tmpdir(), "dalbo-counts-"))] : [];

export const checkerRun =
  (root: Root) =>
  async (checker: Checker): Promise<Ran> => {
    const own = ownFolderOf(checker);
    const words = checker.root === "cwd" ? [] : [...own, root];
    const program = join(root, checker.program);
    const ran = await programRun(process.execPath, [program, ...checker.args, ...words, "--json"], {
      cwd: root,
    });
    for (const folder of own) rmSync(folder, { recursive: true, force: true });
    return ran;
  };

const manifestSchema = z.looseObject({
  name: defaultBranded("CountedPackageName", z.string()).schema(),
});
export const packagesAt = (root: Root): readonly PackageKnown[] =>
  globSync("packages/*/package.json", { cwd: root }).map((path) => {
    const text = readFileSync(join(root, path), "utf8");
    const { name } = manifestSchema.parse(JSON.parse(text));
    return { folder: filePathSchema.parse(dirname(path)), name: shownWords(name) };
  });
