import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { switchedOffRun } from "../src/switchedOff/command.ts";
import type { ConfigAt } from "../src/switchedOff/command.ts";
import { nodePortsAt } from "./nodePorts.ts";

/** switched-off-checks, `node packages/limits/bin/switchedOff.ts [<root>]` (src/switchedOff/). */

const moduleSchema = z.object({ default: z.unknown() });
const jsonSchema = z.string().transform((text): unknown => JSON.parse(text));

const configAt: ConfigAt = async (root, file) => {
  const at = resolve(root, file);
  return file.endsWith(".json")
    ? jsonSchema.parse(readFileSync(at, "utf8"))
    : moduleSchema.parse(await import(pathToFileURL(at).href)).default;
};

const report = await switchedOffRun(process.argv.slice(2), nodePortsAt, configAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
