import { createInterface } from "node:readline/promises";
import type { Readable, Writable } from "node:stream";
import type { Ask } from "./ports.ts";

/**
 * Questions asked on `output` and answered on `input`: in a terminal, stderr and stdin, so stdout
 * keeps only what dalbo says; asked only when both are a terminal (slice-003a2c, implementation,
 * choice 11). A choice is picked by its number; anything else asks again.
 */
export const askOver = (input: Readable, output: Writable): Ask => ({
  inTerminal: [input, output].every((stream) => "isTTY" in stream && stream.isTTY === true),
  choose: async (question, choices) => {
    const lines = choices.map((choice, at) => `  ${String(at + 1)}. ${choice.words}`);
    const prompt = `which, 1 to ${String(choices.length)}? `;
    output.write(`${question}\n${lines.join("\n")}\n${prompt}`);
    // Lines read as they come, so one typed ahead of its prompt isn't lost.
    const asking = createInterface({ input, terminal: false });
    try {
      for await (const answer of asking) {
        const said = answer.trim();
        const picked = /^\d+$/u.test(said) ? choices[Number(said) - 1] : undefined;
        if (picked !== undefined) return picked.value;
        output.write(prompt);
      }
    } finally {
      asking.close();
    }
    throw new Error("no choice was made before the input ended");
  },
});
