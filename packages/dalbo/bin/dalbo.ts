#!/usr/bin/env node
import { nodeContext } from "../src/adapters/node.ts";
import { filePathSchema } from "../src/adapters/ports.ts";
import { cliWordSchema } from "../src/cli/args.ts";
import { runCli } from "../src/cli/main.ts";

process.exitCode = await runCli(
  nodeContext(process.env),
  process.argv.slice(2).map((word) => cliWordSchema.parse(word)),
  filePathSchema.parse(process.cwd()),
);
