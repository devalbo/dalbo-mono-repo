import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * The features' named texts (the Gherkin style guide's rule 4; slice-002a3a): a text many scenarios
 * share is a file of its own beside the features, `texts/<name>.txt`, placed in a doc string by its
 * name, `{{name}}`, on a line of its own.
 */

const TEXTS = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "..",
  "docs",
  "dalbo",
  "features",
  "texts",
);

/** A named text (the style guide's rule 4): `texts/<name>.txt`, beside the features. */
const textNamed = async (name: string): Promise<string> => {
  const file = join(TEXTS, `${name}.txt`);
  if (!existsSync(file)) {
    throw new Error(`no named text ${name}: there's no ${file}`);
  }
  return (await readFile(file, "utf8")).replace(/\n$/u, "");
};

/** A doc string with each `{{name}}` line made the text of that name, itself expanded. */
export const expanded = async (text: string): Promise<string> => {
  const lines = await Promise.all(
    text.split("\n").map(async (line) => {
      const named = /^\{\{(?<name>[\w-]+)\}\}$/u.exec(line.trim())?.groups?.name;
      return named === undefined ? line : expanded(await textNamed(named));
    }),
  );
  return lines.join("\n");
};
