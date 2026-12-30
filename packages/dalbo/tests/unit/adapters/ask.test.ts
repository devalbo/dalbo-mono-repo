import { PassThrough } from "node:stream";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { askOver } from "#src/adapters/ask.ts";

/** A store to choose, and the words it's shown by. */
interface Choice {
  readonly value: "sqlite" | "evolu";
  readonly words: ShownWords;
}
const CHOICES: readonly Choice[] = [
  { value: "sqlite", words: shownWords("sqlite: one SQLite file") },
  { value: "evolu", words: shownWords("evolu: Evolu's databases") },
];

/** A stream that says it's a terminal, as a TTY's does. */
const terminal = (): PassThrough => Object.assign(new PassThrough(), { isTTY: true });

/** What's written to `output`, whenever it's asked for. */
const shownOn = (output: PassThrough) => {
  const chunks: Buffer[] = [];
  output.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });
  return () => Buffer.concat(chunks).toString();
};

/** Asks with `answers` typed one a line, and gives what was picked and what was shown. */
const asked = async (answers: readonly Parameters<PassThrough["end"]>[0][]) => {
  const input = new PassThrough();
  const output = new PassThrough();
  const shown = shownOn(output);
  const ask = askOver(input, output);
  const picked = ask.choose(shownWords("which store?"), CHOICES);
  input.end(answers.map((answer) => `${String(answer)}\n`).join(""));
  const chosen = await picked;
  return { picked: chosen, shown: shown() };
};

describe("ask, over readline (choice 11)", () => {
  it("shows the question and the choices numbered, and takes a number", async () => {
    // Act, Assert
    await expect(asked(["2"])).resolves.toStrictEqual({
      picked: "evolu",
      shown:
        "which store?\n  1. sqlite: one SQLite file\n  2. evolu: Evolu's databases\nwhich, 1 to 2? ",
    });
  });

  it("asks again until a choice's number is given", async () => {
    // Act
    const { picked, shown } = await asked(["", "sqlite", "3", "1.0", " 1 "]);

    // Assert
    expect(picked).toBe("sqlite");
    expect(shown.split("which, 1 to 2? ")).toHaveLength(6);
  });

  it("is refused when the input ends with no choice made", async () => {
    // Act, Assert
    await expect(asked(["4"])).rejects.toThrow("no choice was made before the input ended");
  });
});

describe("ask for a text, and where there's a terminal (choice 11)", () => {
  it("takes any words typed as a text, trimmed, asking again for an empty line", async () => {
    // Arrange
    const [input, output] = [new PassThrough(), new PassThrough()];
    const shown = shownOn(output);

    // Act
    const answer = askOver(input, output).text(shownWords("which folder?"));
    input.end("\n  docs/record \n");

    // Assert
    await expect(answer).resolves.toBe("docs/record");
    expect(shown()).toBe("which folder? which folder? ");
  });

  it("is refused when the input ends with no text given", async () => {
    // Arrange
    const input = new PassThrough();

    // Act
    const answer = askOver(input, new PassThrough()).text(shownWords("which folder?"));
    input.end("\n");

    // Assert
    await expect(answer).rejects.toThrow("no answer was given before the input ended");
  });

  it("says there's a terminal to ask in only when both ends are one", () => {
    // Act, Assert
    expect(askOver(terminal(), terminal()).inTerminal).toBe(true);
    expect(askOver(terminal(), new PassThrough()).inTerminal).toBe(false);
    expect(askOver(new PassThrough(), terminal()).inTerminal).toBe(false);
  });
});
