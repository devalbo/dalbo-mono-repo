import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { switchedOffRun } from "#src/switchedOff/command.ts";
import type { ConfigAt } from "#src/switchedOff/command.ts";
import { lintConfigSchema } from "#src/switchedOff/switchedOff.contract.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { readAt } from "./versions.ts";

/** switched-off-checks, `node packages/limits/bin/switchedOff.ts [<root>] [--json]` (src/switchedOff/). */

/** A config's own module: what it gives is judged by the check, so all that's held here is that it gives one. */
const givenSchema = z.looseObject({});
const moduleSchema = z.object({ default: givenSchema });
interface GivesOne {
  readonly default: Readonly<z.input<typeof givenSchema>>;
}

const configAt: ConfigAt = async (root, file) => {
  const at = resolve(root, file);
  if (file.endsWith(".json"))
    return lintConfigSchema.safeParse(JSON.parse(readFileSync(at, "utf8")));
  const loaded = await import(pathToFileURL(at).href).then((its: GivesOne) =>
    moduleSchema.parse(its),
  );
  return lintConfigSchema.safeParse(loaded.default);
};

await printReport(
  {
    checker: "switched-off-checks",
    measuredBy: [toolIn(new URL("../", import.meta.url), "vite")],
    readAt,
  },
  (argv) => switchedOffRun(argv, nodePortsAt, configAt),
);
