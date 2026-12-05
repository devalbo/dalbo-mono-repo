#!/usr/bin/env node
import { endOnClosedPipe, nodeContext } from "../src/adapters/node.ts";
import { runCli } from "../src/cli/main.ts";

endOnClosedPipe(process.stdout, () => process.exit());
process.exitCode = await runCli(nodeContext(process.env), process.argv.slice(2), process.cwd());
