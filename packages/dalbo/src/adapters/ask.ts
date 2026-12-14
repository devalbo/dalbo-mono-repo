import { createInterface } from "node:readline/promises";
import type { Readable, Writable } from "node:stream";
import { answerSchema, type Ask } from "./ports.ts";

/** Asks `prompt` until a line typed reads as an answer; `none` is thrown when the input ends first. */
const answered = async <T>(
  input: Readable,
  output: Writable,
  prompt: string,
  read: (said: string) => T | undefined,
  none: string,
): Promise<T> => {
  output.write(prompt);
  // Lines read as they come, so one typed ahead of its prompt isn't lost.
  const asking = createInterface({ input, terminal: false });
  try {
    for await (const line of asking) {
      const answer = read(line.trim());
      if (answer !== undefined) return answer;
      output.write(prompt);
    }
  } finally {
    asking.close();
  }
  throw new Error(none);
};

/**
 * Questions asked on `output` and answered on `input`: in a terminal, stderr and stdin, so stdout
 * keeps only what dalbo says; asked only when both are a terminal (slice-003a2c, implementation,
 * choice 11). A choice is picked by its number, a text is any line but an empty one; anything else
 * asks again.
 */
export const askOver = (input: Readable, output: Writable): Ask => ({
  inTerminal: [input, output].every((stream) => "isTTY" in stream && stream.isTTY === true),
  choose: async (question, choices) => {
    const lines = choices.map((choice, at) => `  ${String(at + 1)}. ${choice.words}`);
    output.write(`${question}\n${lines.join("\n")}\n`);
    const picked = await answered(
      input,
      output,
      `which, 1 to ${String(choices.length)}? `,
      (said) => (/^\d+$/u.test(said) ? choices[Number(said) - 1] : undefined),
      "no choice was made before the input ended",
    );
    return picked.value;
  },
  text: (question) =>
    answered(
      input,
      output,
      `${question} `,
      (said) => answerSchema.safeParse(said).data,
      "no answer was given before the input ended",
    ),
});
