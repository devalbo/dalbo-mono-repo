#!/usr/bin/env node
import { nodeContext } from "../src/adapters/node.ts";
import { filePathSchema } from "../src/adapters/ports.ts";
import { cliWordSchema } from "../src/cli/words.ts";
import { runCli } from "../src/cli/commands.ts";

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
// Evolu leaves handles open after its store is closed, which kept the process alive for seconds
// with nothing left to do; exit once stdout has flushed what was printed.
process.stdout.write("", () => process.exit(code));
