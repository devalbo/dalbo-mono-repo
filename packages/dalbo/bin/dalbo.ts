#!/usr/bin/env node
import { nodeContext } from "../src/adapters/node.ts";
import { filePathSchema } from "../src/adapters/ports.ts";
import { cliWordSchema } from "../src/cli/args.ts";
import { runCli } from "../src/cli/main.ts";

const code = await runCli(
  nodeContext(process.env),
  process.argv.slice(2).map((word) => cliWordSchema.parse(word)),
  filePathSchema.parse(process.cwd()),
);
// Evolu leaves handles open after its store is closed, which kept the process alive for seconds
// with nothing left to do; exit once stdout has flushed what was printed.
process.stdout.write("", () => process.exit(code));
