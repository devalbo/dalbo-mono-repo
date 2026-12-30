import { codeSmellsDaily } from "#src/codeSmells/daily/command.ts";
import { versions } from "./versions.ts";

/** The dailies' part for the smells, `node packages/lint/bin/codeSmellsDaily.ts` (src/codeSmells/daily/), read only. */

const { exit, lines } = await codeSmellsDaily(process.argv.slice(2), {
  ...versions.folder,
  ...versions.history,
});
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
