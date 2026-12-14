import type { ShownWords } from "dalbo-brands";
import { cliWordSchema } from "../../src/cli/words.ts";
import { runCli } from "../../src/cli/commands.ts";
import type { Fake } from "./fakeContext.ts";
import { IN_REPO } from "./sliceCommands.ts";

/** What a run printed, and its exit code. */
export interface Ran {
  readonly code: number;
  readonly printed: readonly ShownWords[];
}

/** Runs dalbo's command line on the fake, in the workspace, with the words as the shell gives them. */
export const cli = async (fake: Fake, ...raw: readonly string[]): Promise<Ran> => {
  const before = fake.printed.length;
  const code = await runCli(
    fake.ctx,
    raw.map((word) => cliWordSchema.parse(word)),
    IN_REPO,
  );
  return { code, printed: fake.printed.slice(before) };
};
