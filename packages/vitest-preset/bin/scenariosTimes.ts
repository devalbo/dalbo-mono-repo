import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { scenariosTimesRun } from "#src/scenarioTimes/command.ts";
import { timesPathSchema } from "#src/scenarioTimes/timesOf.ts";
import { testFileTextSchema } from "#src/tags/tags.contract.ts";
import { commitWholeAt } from "#bin/kept/commitWhole.ts";

/** `pnpm scenarios:times [--keep <folder> | <folder> --between <commit> <commit>]` (src/scenarioTimes/command.ts). */

const ROOT = timesPathSchema.parse(join(import.meta.dirname, "..", "..", ".."));

const { exit, lines } = await scenariosTimesRun(process.argv.slice(2), {
  // Where packages/dalbo/vitest.scenarios.config.ts has them written.
  lastRun: timesPathSchema.parse(
    join(ROOT, "packages", "dalbo", ".check", "numbers", "scenario-times.json"),
  ),
  read: (file) => (existsSync(file) ? testFileTextSchema.parse(readFileSync(file, "utf8")) : null),
  write: (file, text) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  },
  commitNow: commitWholeAt(ROOT),
});
const said = `${lines.join("\n")}\n`;
if (exit === 0) process.stdout.write(said);
else process.stderr.write(said);
process.exitCode = exit;
