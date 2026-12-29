import { programExitSchema, programSaidSchema, type StartsProgram } from "dalbo-version-control";
import {
  envValueSchema,
  type Processes,
  toolArgSchema,
  toolInputSchema,
  toolSchema,
} from "#src/adapters/ports.ts";

/** In English, whatever a person's computer speaks: some of git's answers are told by its words alone (cl-rp1/971#5). */
const IN_ENGLISH = { LC_ALL: envValueSchema.parse("C") };

/** How version control's package is given a program to run: by whatever dalbo runs processes with, so its timings and its tests' fakes hold there too (slice-066). */
export const startsPrograms =
  ({ run }: Pick<Processes, "run">): StartsProgram =>
  async ([program, ...words], cwd, input) => {
    const { code, stdout, stderr } = await run(
      toolSchema.parse(program),
      words.map((word) => toolArgSchema.parse(word)),
      cwd,
      input === null ? null : toolInputSchema.parse(input),
      IN_ENGLISH,
    );
    return {
      code: programExitSchema.parse(code),
      stdout: programSaidSchema.parse(stdout),
      stderr: programSaidSchema.parse(stderr),
    };
  };
