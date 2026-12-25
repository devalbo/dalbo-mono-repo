import { type ShownWords, shownWords } from "dalbo-brands";
import type { Paint } from "#src/adapters/ports.ts";
import { shellQuoted } from "#src/cli/words.ts";
import type { DoSteps } from "./startSteps.contract.ts";

/** Takes a start's steps by printing them for the maintainer to run (slice-002, Design 3), and runs none. */
export const printSteps =
  (print: (words: ShownWords) => void, paint: Paint): DoSteps =>
  (steps) => {
    const lines = steps
      .filter((step) => step.does === "run")
      .map(({ program, words }) =>
        paint(
          "command",
          shownWords(`  ${[program, ...words.map((word) => shellQuoted(word))].join(" ")}`),
        ),
      );
    print(
      shownWords(
        ["For the maintainer, git (from Code's by-hand implementer):", ...lines].join("\n"),
      ),
    );
    return Promise.resolve({ is: "printed" });
  };
