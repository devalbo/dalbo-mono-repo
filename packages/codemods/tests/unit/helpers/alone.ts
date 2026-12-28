import {
  type CodemodAsked,
  codemodAskedSchema,
  type CodemodRefused,
  type CodemodReport,
  type codemodsFileSchema,
} from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

/** A file as await-alone leaves it, for its tests. */

export const FILE = "packages/one/src/a.ts";

type Alone = Extract<CodemodAsked, { readonly codemod: "await-alone" }>;
type Line = Alone["longestFile"]["tellFrom"] | 4 | 5 | 10 | 11 | 1000;

/** What `codemods.json` has, and the two lengths told from. */
export interface Given {
  readonly names: Parameters<typeof codemodsFileSchema.parse>[0];
  readonly pure: Parameters<typeof codemodsFileSchema.parse>[0];
  readonly function: Line;
  readonly file: Line;
}

export const NOTHING: Given = { names: [], pure: [], function: 1000, file: 1000 };

/** A file after a run, and what the run said. */
export interface SweptAlone {
  readonly report: CodemodReport | CodemodRefused;
  readonly text: Text;
  readonly flat: Text;
}

/** `source` after a run that writes: `flat` is its text with every space made one. */
export const sweptWith = async (source: Text, given: Given): Promise<SweptAlone> => {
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

export const swept = (source: Text): Promise<SweptAlone> => sweptWith(source, NOTHING);

/** `body` in an async function. */
export const sweptIn = (body: Text): Promise<SweptAlone> =>
  swept(`export const f = async () => {\n${body}\n};\n`);
