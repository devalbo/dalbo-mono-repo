import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { plainTextSchema, SecretKind, Stretch } from "./shapes.ts";

/** The words put in a secret's place (slice-012a, A1), and where a word gives its value inline. */

/** What's put in place of a secret dalbo can't say the kind of (A1): what rows before hold too. */
export const WITHHELD = cliWordSchema.parse("<withheld>");

/** What's put in place of a secret of a kind dalbo can say (A1). */
export const withheldAs = (kind: SecretKind): CliWord => cliWordSchema.parse(`<withheld: ${kind}>`);

/** The words already put in a secret's place. */
export const PLACEHOLDER = /<withheld(?:: [a-z ]+)?>/gu;

export const isPlaceholder = (word: z.input<typeof cliWordSchema>): boolean =>
  [...word.matchAll(PLACEHOLDER)].some((match) => match[0] === word);

/** Where `text` holds a word already put in a secret's place. */
export const placeholdersIn = (text: z.input<typeof plainTextSchema>): readonly Stretch[] =>
  [...text.matchAll(PLACEHOLDER)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));

const inlineAtSchema = counted(
  "where an option's word gives its value, or -1 where it gives none",
  z.number().int().min(-1),
);

/** Where an option's word gives its value inline: after its name's first `=` or `:`. */
export const inlineAt = (word: CliWord): Inferred<typeof inlineAtSchema> => {
  const at = word.slice(1).search(/[=:]/u);
  return at === -1 ? -1 : at + 1;
};
