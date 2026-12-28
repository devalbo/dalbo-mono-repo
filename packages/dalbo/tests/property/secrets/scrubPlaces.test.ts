import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "../../../src/cli/words.ts";
import { leavesOf, type UsageLeaf } from "../../../src/recording/marks.ts";
import { readWords } from "../../../src/recording/reader.ts";
import type { Declared } from "../../../src/recording/recorded.ts";
import { scrubWords } from "../../../src/recording/scrub.ts";
import { leaked, type Secret } from "../../helpers/across/secrets.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/**
 * slice-012a, V2's place (Design 1, A5, from cl-rp1's landing finding 1; cl-albo1 msg 382): in a
 * command dalbo couldn't read, a secret given as the value of any option the command has, safe or
 * not, free text or not, as the next word or after `=`, is never kept. Every command, every option
 * that takes a value, each of three secrets: a token, a login in a relay's address, an AWS key. The
 * line is made one not read by a mistyped `--rely x` after it. Not generated: every case, each run.
 */

const PLACED: readonly Secret[] = [
  {
    kind: "a token",
    words: [joined("g", "hp_R4nd0mT0k3nG1tHubAbCdEfGhIjKlMnOp367")],
    cores: ["R4nd0mT0k3nG1tHub"],
  },
  { kind: "a login", words: [wsAt(joined("u", ":pl4cedPw@h:9/"))], cores: ["pl4cedPw"] },
  { kind: "a token", words: [joined("A", "KIAIOSFODNN7EXAMPLQ")], cores: ["IOSFODNN7EXAMPLQ"] },
];

/** A value for each argument a command takes, so its words are as near read as they can be. */
const ARGUMENTS = new Map<UsageLeaf["metavar"], z.input<typeof cliWordSchema>>([
  ["SLICE", "slice-012a"],
  ["AGENT", "cl-rv1"],
  ["ZIP", "facts.zip"],
  ["BLOCK", "checkpoint-1"],
  ["LINE", "dalbo slices"],
]);

const words = (given: readonly z.input<typeof cliWordSchema>[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** The options a command has that take a value, by their first name. */
const valuedOptions = (command: Declared): readonly CliWord[] =>
  words(
    leavesOf(command.options.usage).flatMap((leaf: UsageLeaf) =>
      leaf.type === "option" && leaf.metavar !== undefined ? [leaf.names[0] ?? ""] : [],
    ),
  );

interface Line {
  readonly line: readonly CliWord[];
  readonly secret: Secret;
}
/** Each line: a command's name and arguments, the option and the secret, then a mistyped option. */
const linesOf = (command: Declared): readonly Line[] => {
  const named = command.name.split(" ");
  const args = leavesOf(command.options.usage).flatMap((leaf) =>
    leaf.type === "argument" ? [ARGUMENTS.get(leaf.metavar) ?? "x"] : [],
  );
  return valuedOptions(command).flatMap((option) =>
    PLACED.flatMap((secret) => {
      const [value = ""] = secret.words;
      return [
        { line: words([...named, ...args, option, value, "--rely", "x"]), secret },
        { line: words([...named, ...args, `${option}=${value}`, "--rely", "x"]), secret },
      ];
    }),
  );
};

describe("slice-012a, V2's place: a secret as any option's value, in a command not read (A5)", () => {
  it.each(
    COMMANDS.map((command): readonly [Declared["name"], Declared] => [command.name, command]),
  )("%s: no option's value keeps a secret", (_, command) => {
    // Arrange
    const reading = {
      named: command.name.split(" ").length,
      options: command.options.usage,
      read: false,
    };
    const cases = linesOf(command);

    // Act, Assert
    expect(cases.length, "options with a value").toBeGreaterThan(0);
    for (const { line, secret } of cases) {
      const kept = scrubWords(line, readWords(line, reading)).join(" ");
      expect(leaked(kept, [secret]), `${line.join(" ")} => ${kept}`).toBeNull();
    }
  });
});
