import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import type { storeWords } from "#tests/helpers/sets/setStore.ts";

/**
 * The features' named texts (the Gherkin style guide's rule 4; slice-002a3a): a text many scenarios
 * share is a file of its own beside the features, `texts/<name>.txt`, placed in a doc string by its
 * name, `{{name}}`, on a line of its own. And a set's words, `{{store}}`, placed within a line: the
 * one inline name (slice-003a1, implementation, chosen 8).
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

const textNameSchema = defaultBranded("TextName", z.string().regex(/^[\w-]+$/u)).schema();
type TextName = Inferred<typeof textNameSchema>;

/** A named text (the style guide's rule 4): `texts/<name>.txt`, beside the features. */
const textNamed = async (name: TextName): Promise<FileText> => {
  const file = join(TEXTS, `${name}.txt`);
  if (!existsSync(file)) {
    throw new Error(`no named text ${name}: there's no ${file}`);
  }
  const contents = await readFile(file, "utf8");
  return fileTextSchema.parse(contents.replace(/\n$/u, ""));
};

/**
 * A doc string with each `{{name}}` line made the text of that name, itself expanded, and each
 * `{{store}}` within a line made `store`, the set's words.
 */
export const expanded = async (
  text: z.input<typeof fileTextSchema>,
  store: ReturnType<typeof storeWords>,
): Promise<FileText> => {
  const lines = await Promise.all(
    text.split("\n").map(async (line) => {
      const named = /^\{\{(?<name>[\w-]+)\}\}$/u.exec(line.trim())?.groups?.name;
      if (named === undefined || named === "store") return line.replaceAll("{{store}}", store);
      const words = await textNamed(textNameSchema.parse(named));
      return expanded(words, store);
    }),
  );
  return fileTextSchema.parse(lines.join("\n"));
};
