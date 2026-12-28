import { shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-limits";
import { parseSync, Visitor } from "oxc-parser";
import type { ExportAllDeclaration, ImportExpression, TSImportType } from "oxc-parser";
import {
  type ByName,
  type ImportByName,
  importByNameSchema,
  type ReachedBy,
} from "./importsByName.contract.ts";
import { reachedBy } from "./reachedBy.ts";

/** Each import that leaves its folder, written by its package's name for it (slice-051, Design 1). */

/** What an import names, where it's a string: from where to where in the file, and its words. */
type Named = Pick<ExportAllDeclaration["source"], "start" | "end" | "value">;
type Words = Parameters<ReachedBy>[1];

/** By `../`, or into a subfolder by `./`. */
const LEAVES = /^(?:\.\.\/|\.\/[^/]+\/)/u;

/** Its name for the file `words` reaches from `file`; null where it has none. */
const nameFor = (file: Parameters<ByName>[0], words: Words): ImportByName | null => {
  const inside = reachedBy(file, words)?.replace(/^packages\/[^/]+\//u, "");
  return importByNameSchema.safeParse(`#${String(inside)}`).data ?? null;
};

type Program = ReturnType<typeof parseSync>["program"];

/** Every string an import, a re-export, an `import()` or a type's `import()` names in `program`. */
const namedIn = (program: Program): readonly Named[] => {
  const named = new Set<Named>();
  const see = (source: ExportAllDeclaration["source"] | null): void => {
    if (source !== null) named.add(source);
  };
  const seeGiven = ({ source }: ImportExpression): void => {
    if (source.type === "Literal" && typeof source.value === "string")
      named.add({ ...source, value: source.value });
  };
  new Visitor({
    ImportDeclaration: ({ source }) => {
      see(source);
    },
    ExportNamedDeclaration: ({ source }) => {
      see(source);
    },
    ExportAllDeclaration: ({ source }) => {
      see(source);
    },
    ImportExpression: seeGiven,
    TSImportType: ({ source }: TSImportType) => {
      see(source);
    },
  }).visit(program);
  return [...named];
};

/** `ByName`, but for the formatting, which is whoever writes it's: the files of a run are formatted together. */
export const byName: ByName = (file, text) => {
  const { program, errors } = parseSync(file, text);
  if (errors.length > 0) return null;
  const leaving = namedIn(program)
    .filter(({ value }) => LEAVES.test(value))
    .map(({ start, end, value }) => {
      const words = shownWords(value);
      return { start, end, words, name: nameFor(file, words) };
    })
    .toSorted((a, b) => b.start - a.start);
  const written = leaving.filter(({ name }) => name !== null);
  return {
    text: fileTextSchema.parse(
      written.reduce(
        (so, { start, end, name }) => `${so.slice(0, start)}"${String(name)}"${so.slice(end)}`,
        String(text),
      ),
    ),
    written: written.length,
    left: leaving.flatMap(({ name, words }) => (name === null ? [words] : [])).toReversed(),
  };
};
