import { nodeContext } from "#src/adapters/node.ts";
import { exitOf } from "#src/adapters/node/exit.ts";
import type { ShownWords } from "dalbo-brands";
import { type ExitCode, exitCodeSchema, filePathSchema } from "dalbo-facts";
import { tellsItsTimes } from "#src/adapters/timings/ownTimes.ts";
import { crashing } from "#src/adapters/timings/processEnds.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import { runCli } from "#src/cli/commands.ts";

tellsItsTimes(process.env);

const run = async (): Promise<ExitCode> => {
  const ctx = nodeContext(process.env);
  const code = await runCli(
    ctx,
    process.argv.slice(2).map((word) => cliWordSchema.parse(word)),
    filePathSchema.parse(process.cwd()),
  );
  // dalbo's own timings, when DALBO_TIMINGS asked for them: after the output, on stderr, so a pipe
  // of the output is the same with them or without.
  const timings = ctx.timings.report();
  if (timings !== null) {
    process.stderr.write(`${timings}\n`);
  }
  return exitCodeSchema.parse(code);
};

const printError = (words: ShownWords): void => {
  process.stderr.write(`${words}\n`);
};
// Evolu's workers can throw outside any call: said, and ended, as what the run itself throws is.
process.on("uncaughtException", (error) => {
  void exitOf(async () => {
    await crashing(error);
    throw error;
  }, printError).then((crashed) => process.exit(crashed));
});
const code = await exitOf(run, printError);
// Evolu leaves handles open after its store is closed, which kept the process alive for seconds
// with nothing left to do; exit once stdout has flushed what was printed.
process.stdout.write("", () => process.exit(code));
