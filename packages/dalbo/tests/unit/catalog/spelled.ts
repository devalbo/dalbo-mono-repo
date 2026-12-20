import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { shownWords, type ShownWords } from "dalbo-brands";
import type { Catalog } from "../../../src/catalog/schema.ts";

/**
 * slice-016a, Done when 3: no command's or option's word spelled in `src/` but in the catalog's data,
 * and no mark set but from it. What it reads: each file with its comments taken out, a comment
 * being a block comment or a line that starts `//`. What it can't tell apart: a word built from
 * parts (`"--" + id`), and a command named without `dalbo` before it ("slice start writes the
 * plan"), which it doesn't look for, since a command's own words (`set`, `add`) are everyday ones.
 */

/** The files that may spell the catalog's words: its data, and the marks' own. */
const DATA = /^catalog\/(?:options|sliceCommands|factsCommands|pageCommands|runCommands)\.ts$/u;

/** Where `safe(` and `withheld(` may be called: the parsers built from the catalog, and their definitions. */
const MARKING = new Set(["catalog/parsers.ts", "recording/marks.ts"]);

/** Every `.ts` file under `folder`, by its path from there. */
export const sourcesIn = (folder: string): readonly string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return sourcesIn(path).map((each) => join(name, each));
    return name.endsWith(".ts") ? [name] : [];
  });

/** `text` with its comments taken out. */
const uncommented = (text: string): string =>
  text.replaceAll(/\/\*[\s\S]*?\*\//gu, "").replaceAll(/^\s*\/\/.*$/gmu, "");

const escaped = (word: string): string => word.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** Each word of `catalog` spelled in `text`, from the file at `path`, as a line saying so. */
export const spelledIn = (catalog: Catalog, path: string, text: string): readonly ShownWords[] => {
  if (DATA.test(path)) return [];
  const code = uncommented(text);
  const options = catalog.options
    .filter(({ word }) => new RegExp(`(?<![\\w-])${escaped(word)}(?![\\w-])`, "u").test(code))
    .map(({ word }) => `${path} spells ${word}`);
  const commands = catalog.commands
    .filter(({ id }) => new RegExp(`\\bdalbo ${escaped(id)}(?![\\w-])`, "u").test(code))
    .map(({ id }) => `${path} spells dalbo ${id}`);
  const marks =
    !MARKING.has(path) && /(?<![<\w.])(?:safe|withheld)\(/u.test(code)
      ? [`${path} marks a parser itself`]
      : [];
  return [...options, ...commands, ...marks].map((line) => shownWords(line));
};

/** Each word of `catalog` spelled under `folder`, every file's, a line each. */
export const spelledUnder = (catalog: Catalog, folder: string): readonly ShownWords[] =>
  sourcesIn(folder).flatMap((path) =>
    spelledIn(
      catalog,
      relative(folder, join(folder, path)),
      readFileSync(join(folder, path), "utf8"),
    ),
  );
