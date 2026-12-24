import type { Parser } from "@optique/core";
import { formatUsage, formatUsageTerm } from "@optique/core/usage";
import { shownWords, type ShownWords } from "dalbo-brands";
import { type Usage, usageSchema } from "#src/cli/words.ts";
import { WHY } from "#src/recording/why.ts";
import { CATALOG } from "./catalog.ts";
import { optionIn } from "./ids.ts";
import type { CommandWord } from "./schema.ts";

/** The program, as help and usage name it. */
export const PROGRAM = "dalbo";

/**
 * What `dalbo help` prints, and every refusal of words it can't read under it (slice-016a, Design
 * 6): each built command's usage line as Optique writes it from `root`, under the catalog's groups,
 * then the options every command takes, once, `--help` and `--version`.
 */

/** The options `parser` takes, as their own pages show them: `[--because TEXT]`. */
export const optionsOf = (parser: Parser): ShownWords =>
  shownWords(
    parser
      .getDocFragments({ kind: "unavailable" })
      .fragments.flatMap((fragment) =>
        fragment.type === "section" ? fragment.entries : [fragment],
      )
      .map(({ term }) => `[${formatUsageTerm(term)}]`)
      .join(" "),
  );

/** A usage line, under its group's heading when it has one. */
const placed = (line: ShownWords, headed: Set<CommandWord>): readonly ShownWords[] => {
  const group = CATALOG.groups.find(({ word }) => line.startsWith(`${PROGRAM} ${word} `));
  if (group === undefined) return [shownWords(`  ${line}`)];
  const heading = headed.has(group.word)
    ? []
    : [shownWords(`  ${PROGRAM} ${group.word}: ${group.line}`)];
  headed.add(group.word);
  return [...heading, shownWords(`    ${line}`)];
};

/** `dalbo help`'s page, from `root`, every command's parser. */
export const usageOf = (root: Parser): Usage => {
  const headed = new Set<CommandWord>();
  const lines = formatUsage(PROGRAM, root.usage, { expandCommands: true })
    .split("\n")
    .flatMap((line) => placed(shownWords(line), headed));
  const help = optionIn(CATALOG, "help");
  const version = optionIn(CATALOG, "version");
  return usageSchema.parse(
    [
      "usage:",
      ...lines,
      "",
      `  every command: ${optionsOf(WHY)}`,
      `  ${help.word}: ${help.line}`,
      `  ${version.word}: ${version.line}`,
      // Optique writes a line's arguments after its options; either order is read (cl-rv1's nit 5).
      "  a command's arguments are written after its options here, and may come before them too",
    ].join("\n"),
  );
};
