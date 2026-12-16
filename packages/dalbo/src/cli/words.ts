import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { JSONL_FS } from "../facts/storeWhere.ts";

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

/** The usage of the slice commands and the relay (Design §4). */
export const USAGE: Usage = usageSchema.parse(`usage:
  dalbo slice add --name "<name>" [--parent <slice>] <writes>
  dalbo slice add --purpose <purpose> --parent <slice> [--name "<name>"] <writes>
  dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
  dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
  dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
  dalbo slice start <slice>.<purpose> [--onto <branch>] <writes>
  dalbo slices [--state <state>] [--owner <agent>] <reads>
  dalbo facts copy <writes>
  dalbo facts migrate [--author <agent>]
  DALBO_STORE=<store> dalbo facts migrate --reviewed <hash> [--author <agent>]
  dalbo facts export <zip> <reads>
  DALBO_STORE=<store> dalbo facts import <zip> <writes>
  dalbo init [--store ${JSONL_FS}|sqlite|evolu|parity|trio] [--root <folder>] [--author <agent>]
  dalbo relay [--port 4398]
  dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id>] <reads>
  dalbo cmd <id> <writes> -- <line>…
  dalbo help

  writes: [--author <agent>] [--relay <ws url>]   to every store the config names
  reads:  [--author <agent>] [--relay <ws url>]   from each, refused when they differ
  every command: [--because "<why>"] [--prompted-by <slik>] [--asked-by <agent>] [--keep-output]
  author: --author, or DALBO_AUTHOR for the shell (export DALBO_AUTHOR=<you>); one is needed
  states: planned backlog building landed-on-parent landed-on-main dropped
  purposes: implementation verification reconciliation`);

/** A whole command line, as a row keeps it: `dalbo` and its words, each quoted as it needs. */
export const commandLineSchema = defaultBranded("CommandLine", z.string()).schema();
export type CommandLine = Inferred<typeof commandLineSchema>;

/** A word as a command line would need it: as it is, or in double quotes, `"` as `\"` (chosen 7). */
export const quoted = (word: CliWord): CliWord =>
  /^[^\s"']+$/u.test(word) ? word : cliWordSchema.parse(`"${word.replaceAll('"', '\\"')}"`);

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
