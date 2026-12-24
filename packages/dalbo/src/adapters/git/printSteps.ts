import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Paint } from "#src/adapters/ports.ts";
import type { DoSteps, StartStep } from "./startSteps.contract.ts";

/** One word of a command printed for the maintainer, quoted for a shell where it needs to be. */
const shellWordSchema = defaultBranded("ShellWord", z.string()).schema();

/** A step dalbo hands over: the plan's file is the one it writes itself, both ways. */
type RunStep = Extract<StartStep, { does: "run" }>;

/** A word as a shell takes it: as it is when it's safe, else in single quotes. */
const quoted = (word: RunStep["words"][number]): Inferred<typeof shellWordSchema> =>
  shellWordSchema.parse(
    /^[\w@%+=:,./~-]+$/u.test(word) ? word : `'${word.replaceAll("'", String.raw`'\''`)}'`,
  );

/** Takes a start's steps by printing them for the maintainer to run (slice-002, Design 3), and runs none. */
export const printSteps =
  (print: (words: ShownWords) => void, paint: Paint): DoSteps =>
  (steps) => {
    const lines = steps
      .filter((step) => step.does === "run")
      .map(({ program, words }) =>
        paint(
          "command",
          shownWords(`  ${[program, ...words.map((word) => quoted(word))].join(" ")}`),
        ),
      );
    print(
      shownWords(
        ["For the maintainer, git (from Code's by-hand implementer):", ...lines].join("\n"),
      ),
    );
    return Promise.resolve({ is: "printed" });
  };
