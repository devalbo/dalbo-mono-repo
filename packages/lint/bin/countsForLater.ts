import { forLaterRun } from "#src/codeSmells/bucket/command.ts";
import { lintPortsAt, smellsPortsAt } from "./listPorts.ts";

/** `pnpm counts:for-later [--of <rule>]` (src/codeSmells/bucket/command.ts), read only. */

const { exit, lines } = await forLaterRun(process.argv.slice(2), {
  smells: smellsPortsAt,
  lint: lintPortsAt,
});
const said = `${lines.join("\n")}\n`;
if (exit === 0) process.stdout.write(said);
else process.stderr.write(said);
process.exitCode = exit;
