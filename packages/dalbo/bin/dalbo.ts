#!/usr/bin/env node
import { nodeContext } from "../src/adapters/node.ts";
import { exitOf } from "../src/adapters/node/exit.ts";
import { filePathSchema } from "../src/facts/basics/paths.ts";
import { cliWordSchema } from "../src/cli/words.ts";
import { runCli } from "../src/cli/commands.ts";

const run = async (): Promise<number> => {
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
  return code;
};

const printError = (text: string): void => {
  process.stderr.write(`${text}\n`);
};
// Evolu's workers can throw outside any call: said, and ended, as what the run itself throws is.
process.on("uncaughtException", (error) => {
  void exitOf(() => Promise.reject(error), printError).then((crashed) => process.exit(crashed));
});
const code = await exitOf(run, printError);
// Evolu leaves handles open after its store is closed, which kept the process alive for seconds
// with nothing left to do; exit once stdout has flushed what was printed.
process.stdout.write("", () => process.exit(code));
