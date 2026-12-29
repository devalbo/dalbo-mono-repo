import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { shownWords, type ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import type { Catalog } from "#src/catalog/schema.ts";

/**
 * slice-016a, Done when 3: no command's or option's word spelled in `src/` but in the catalog's data,
 * and no mark set but from it. What it reads: each file with its comments taken out, a comment
 * being a block comment or a line that starts `//`. What it can't tell apart: a word built from
 * parts (`"--" + id`), and a command named without `dalbo` before it ("slice start writes the
 * plan"), which it doesn't look for, since a command's own words (`set`, `add`) are everyday ones.
 */

/** The files that may spell the catalog's words: its data, and the marks' own. */
const DATA = /^catalog\/(?:\w*[Oo]ptions|commands\/\w+(?:Commands|Options))\.ts$/u;

/** Where `safe(` and `withheld(` may be called: the parsers built from the catalog, and their definitions. */
const MARKING = new Set(["catalog/parsers.ts", "recording/marks.ts"]);

/** Another program's option that's a word of dalbo's too, in the one file that gives it to that program: git's reason for a lock, what it prints of a branch and of a commit, and the files it keeps; what a build is tried with, by its contract; and `pnpm dalbo:use`'s own, which loads no catalog (slice-045d); and the checkers' own programs' `--json` (slice-023h). */
const ANOTHERS: ReadonlySet<ShownWords> = new Set([
  shownWords("branches/stepsFor.ts spells --reason"),
  shownWords("branches/branchesAt.ts spells --format"),
  shownWords("history/steps.ts spells --format"),
  shownWords("depths.ts spells --format"),
  shownWords("folder/workingFolder.ts spells --cached"),
  shownWords("workspace/shipped/builtHere.contract.ts spells --version"),
  shownWords("workspace/shipped/builtHere.contract.ts spells --store"),
  shownWords("workspace/shipped/builtHere.contract.ts spells --root"),
  shownWords("workspace/shipped/launcher/switching.ts spells --for"),
  shownWords("checks/checkPrinted.ts spells --json"),
  shownWords("secrets/scan/asked.ts spells --json"),
]);

/** Every `.ts` file under `folder`, by its path from there. */
export const sourcesIn = (folder: FilePath): readonly FilePath[] =>
  readdirSync(folder).flatMap((name) => {
    const path = filePathSchema.parse(join(folder, name));
    if (statSync(path).isDirectory()) {
      return sourcesIn(path).map((each) => filePathSchema.parse(join(name, each)));
    }
    return name.endsWith(".ts") ? [filePathSchema.parse(name)] : [];
  });

/** `text` with its comments taken out. */
const uncommented = (text: FileText): FileText =>
  fileTextSchema.parse(text.replaceAll(/\/\*[\s\S]*?\*\//gu, "").replaceAll(/^\s*\/\/.*$/gmu, ""));

const escaped = (word: Catalog["options"][number]["word"] | Catalog["commands"][number]["id"]) =>
  word.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** Each word of `catalog` spelled in `text`, from the file at `path`, as a line saying so. */
export const spelledIn = (
  catalog: Catalog,
  path: FilePath,
  text: FileText,
): readonly ShownWords[] => {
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
  return [...options, ...commands, ...marks]
    .map((line) => shownWords(line))
    .filter((line) => !ANOTHERS.has(line));
};

/** Each word of `catalog` spelled under `folder`, every file's, a line each. */
export const spelledUnder = (catalog: Catalog, folder: FilePath): readonly ShownWords[] =>
  sourcesIn(folder).flatMap((path) =>
    spelledIn(
      catalog,
      filePathSchema.parse(relative(folder, join(folder, path))),
      fileTextSchema.parse(readFileSync(join(folder, path), "utf8")),
    ),
  );
