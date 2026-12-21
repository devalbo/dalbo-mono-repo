#!/usr/bin/env node
import { join } from "node:path";
import { nodeContext } from "../../src/adapters/node.ts";
import { filePathSchema } from "../../src/adapters/ports.ts";
import { migrationCli } from "./cli.ts";

/**
 * The migration script's entry (slice-012f, part 10): the wiring alone, outside unit coverage as `bin/dalbo.ts` is
 * (answer 48), held by the scenarios through it. Everything it does is `migrationCli`'s.
 */
const code = await migrationCli(
  nodeContext(process.env),
  process.argv.slice(2),
  filePathSchema.parse(process.cwd()),
  filePathSchema.parse(join(import.meta.dirname, "agents.json")),
);
process.stdout.write("", () => process.exit(code));
