import { codemodAskedSchema } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";

/** A file as await-alone leaves it, for its tests. */

export const FILE = "packages/one/src/a.ts";

/** What `codemods.json` has, and the two lengths told from. */
export interface Given {
  readonly names: unknown;
  readonly pure: unknown;
  readonly function: unknown;
  readonly file: unknown;
}

export const NOTHING: Given = { names: [], pure: [], function: 1000, file: 1000 };

/** `source` after a run that writes: `flat` is its text with every space made one. */
export const sweptWith = async (source: unknown, given: Given) => {
  const kept = JSON.stringify({ names: given.names, pure: given.pure });
  const repo = madeRepo(
    [
      [FILE, source],
      ["codemods.json", kept],
    ],
    [],
  );
  const asked = codemodAskedSchema.parse({
    codemod: "await-alone",
    under: ["packages"],
    longestFunction: { most: 1000, tellFrom: given.function },
    longestFile: { most: 1000, tellFrom: given.file },
  });
  const report = await runCodemod(asked, "writes", repo);
  const text = repo.textOf(FILE);
  return { report, text, flat: text.replaceAll(/\s+/gu, " ") };
};

export const swept = (source: unknown) => sweptWith(source, NOTHING);

/** `body` in an async function. */
export const sweptIn = (body: unknown) =>
  swept(`export const f = async () => {\n${String(body)}\n};\n`);
