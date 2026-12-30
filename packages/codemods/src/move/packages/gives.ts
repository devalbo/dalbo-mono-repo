import type { SourceFile } from "ts-morph";
import type { CodeName } from "#src/codemod.contract.ts";
import type { Sources } from "#src/move/among.ts";
import type { Give } from "#src/move/imports/decided.ts";
import { isType } from "#src/move/imports/given.ts";
import { wordsFor } from "#src/move/imports/reached.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { PackageChanged } from "./changed.ts";

/** The names an entry comes to give, since a file outside uses them, and no more (slice-064b, Design 5). */

/** One name, of one file. */
export interface Given extends Omit<Give, "names" | "inCode"> {
  readonly name: CodeName;
  readonly usedBy: PackageChanged["gives"][number]["usedBy"];
}

/** Each name once for each file that has it, by whether any code takes it. */
export const givenBy = (gives: readonly Give[]): readonly Given[] => {
  const all = gives.flatMap(({ names, ...give }) => names.map((name) => ({ ...give, name })));
  const byName = Map.groupBy(all, ({ name, file }) => `${file}#${name}`);
  return [...byName.values()].flatMap((each) => {
    const usedBy = each.some(({ inCode }) => inCode) ? "code" : "tests";
    return each
      .slice(0, 1)
      .map(({ by, entry, name, file, was }): Given => ({ by, entry, name, file, was, usedBy }));
  });
};

const declaredIn = (file: SourceFile | undefined, name: CodeName) =>
  file?.getExportedDeclarations().get(name) ?? [];

/** What an entry gives by a name now: this file's, another's, or nothing. */
export const givenNow = (
  { entry, name, was }: Given,
  sources: Sources,
): "this" | "another" | "nothing" => {
  const declared = declaredIn(sources.get(entry.file), name);
  if (declared.length === 0) return "nothing";
  const wanted = declaredIn(sources.get(was), name);
  return wanted.some((each) => declared.includes(each)) ? "this" : "another";
};

/** The names one line gives, those that are types said to be: all of them at once where that's every one, as the file isn't loaded then. */
const namesIn = (given: readonly Given[], sources: Sources): Text => {
  const each = given.map(({ name, was }) => {
    const source = sources.get(was);
    return { name, isTypes: source !== undefined && isType(source, name) };
  });
  return each.every(({ isTypes }) => isTypes)
    ? `type { ${each.map(({ name }) => name).join(", ")} }`
    : `{ ${each.map(({ name, isTypes }) => (isTypes ? `type ${name}` : name)).join(", ")} }`;
};

/** The lines an entry is given, a file each. */
export const linesFor = (given: readonly Given[], sources: Sources): readonly Text[] =>
  [...Map.groupBy(given, ({ file }) => file)].flatMap(([file, each]) => {
    const names = namesIn(each, sources);
    return each
      .slice(0, 1)
      .map(({ entry, by }) => `export ${names} from "${wordsFor(entry.file, file, by)}";\n`);
  });
