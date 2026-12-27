import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The command line's brands, in a module of their own so a run's recording (`src/recording/`) reads
 * them without loading the CLI that runs it.
 */

/** One word of the command line, as the shell gave it. */
export const cliWordSchema = defaultBranded("CliWord", z.string()).schema();
export type CliWord = Inferred<typeof cliWordSchema>;

/** The usage, as `help` prints it. */
export const usageSchema = defaultBranded("Usage", z.string().min(1)).schema();
export type Usage = Inferred<typeof usageSchema>;

/** A whole command line, as a row keeps it: `dalbo` and its words, each quoted as it needs. */
export const commandLineSchema = defaultBranded("CommandLine", z.string()).schema();
export type CommandLine = Inferred<typeof commandLineSchema>;

/** A word as a command line would need it: as it is, or in double quotes, `"` as `\"` (chosen 7). */
export const quoted = (word: CliWord): CliWord =>
  /^[^\s"']+$/u.test(word) ? word : cliWordSchema.parse(`"${word.replaceAll('"', '\\"')}"`);

/** One word of a command printed for somebody to paste, quoted for a shell where it needs to be. */
const shellWordSchema = defaultBranded("ShellWord", z.string()).schema();

/** A word as a shell takes it: as it is when it's safe, else in single quotes, where nothing is read as anything else. */
export const shellQuoted = (
  word: z.input<typeof shellWordSchema>,
): Inferred<typeof shellWordSchema> =>
  shellWordSchema.parse(
    /^[\w@%+=:,./~-]+$/u.test(word) ? word : `'${word.replaceAll("'", String.raw`'\''`)}'`,
  );

/**
 * A command line's words (chosen 7): split on spaces; `"…"` and `'…'` keep spaces, `\"` inside
 * double quotes is a quote; `$`, backticks, `*` and `~` are text. Null when a quote is left open.
 */
export const splitWords = (line: CommandLine): readonly CliWord[] | null => {
  const words: CliWord[] = [];
  let word = "";
  let started = false;
  let quote: '"' | "'" | null = null;
  for (let at = 0; at < line.length; at += 1) {
    const char = line.charAt(at);
    if (quote !== null) {
      if (quote === '"' && char === "\\" && line.charAt(at + 1) === '"') {
        word += '"';
        at += 1;
      } else if (char === quote) {
        quote = null;
      } else {
        word += char;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/u.test(char)) {
      if (started) words.push(cliWordSchema.parse(word));
      word = "";
      started = false;
    } else {
      word += char;
      started = true;
    }
  }
  if (quote !== null) return null;
  if (started) words.push(cliWordSchema.parse(word));
  return words;
};
