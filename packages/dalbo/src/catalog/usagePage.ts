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

/** A usage line, its group's heading over the group's first. */
const placed = (
  line: ShownWords,
  at: ReturnType<ShownWords["indexOf"]>,
  lines: readonly ShownWords[],
): readonly ShownWords[] => {
  const inGroup = (word: CommandWord, each: ShownWords) => each.startsWith(`${PROGRAM} ${word} `);
  const group = CATALOG.groups.find(({ word }) => inGroup(word, line));
  if (group === undefined) return [shownWords(`  ${line}`)];
  const first = lines.findIndex((each) => inGroup(group.word, each)) === at;
  return [
    ...(first ? [shownWords(`  ${PROGRAM} ${group.word}: ${group.line}`)] : []),
    shownWords(`    ${line}`),
  ];
};

/** `dalbo help`'s page, from `root`, every command's parser. */
export const usageOf = (root: Parser): Usage => {
  const lines = formatUsage(PROGRAM, root.usage, { expandCommands: true })
    .split("\n")
    .map((line) => shownWords(line))
    .flatMap((line, at, all) => placed(line, at, all));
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
