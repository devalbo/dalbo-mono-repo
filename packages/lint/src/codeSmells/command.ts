/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CheckReport } from "#src/lintDisables/check.ts";
import { parsedJson, readJson, reasonWords } from "#src/parts.ts";
import { listedPaths } from "#src/ratchets/folderSizes/command.ts";
import { command } from "#src/release/runner.ts";
import type { Runner } from "#src/release/runner.ts";
import { LIST_FILE, listSchema, rowsAt, smellsReport } from "./check.ts";
import { reportSchema, sitesIn } from "./counts.ts";
import type { Found } from "./counts.ts";

/**
 * code-smells, `node tooling/scripts/bin/codeSmells.ts [--today] [<root>]` (roadmap slice-221):
 * oxlint, with only the plugin's rules on (tooling/code-smells.oxlintrc.json), over the root, each
 * site in a file git lists counted against the root's list. `--today` prints the list's rows at
 * the day's counts instead, for setting it when the check comes in.
 */

const USAGE = "usage: node tooling/scripts/bin/codeSmells.ts [--today] [<root>]";

/** This package's oxlint, and the config turning on the plugin's rules alone. */
const OXLINT = fileURLToPath(new URL("../../../node_modules/.bin/oxlint", import.meta.url));
const CONFIG = fileURLToPath(new URL("../../../../code-smells.oxlintrc.json", import.meta.url));

/** What the command was asked: the counts against the list, or the rows at today's. */
interface Asked {
  readonly today: boolean;
  readonly root: string;
}

const askedOf = (argv: readonly string[], workingFolder: string): Asked | undefined => {
  const today = argv[0] === "--today";
  const rest = today ? argv.slice(1) : argv;
  return rest.length > 1 || rest[0]?.startsWith("-") === true
    ? undefined
    : { today, root: resolve(workingFolder, rest[0] ?? ".") };
};

/** Every smell's site under `root`, or what stopped them being counted. */
const foundUnder = (root: string, runIn: (folder: string) => Runner): Found | CheckReport => {
  const paths = listedPaths(root, runIn);
  if (paths === undefined) {
    return { passed: false, lines: [`✗ git couldn't list ${root}'s files`] };
  }
  const ran = runIn(root)(
    command(OXLINT, "-c", CONFIG, "--disable-nested-config", "--format", "json", "."),
  );
  const report = reportSchema.safeParse(parsedJson(ran.stdout));
  return report.success
    ? sitesIn(report.data, paths)
    : { passed: false, lines: [`✗ oxlint gave no report: ${ran.stderr.trim()}`] };
};

const codeSmellsRun = (
  argv: readonly string[],
  workingFolder: string,
  runIn: (folder: string) => Runner,
): CheckReport => {
  const asked = askedOf(argv, workingFolder);
  if (asked === undefined) {
    return { passed: false, lines: [USAGE] };
  }
  const found = foundUnder(asked.root, runIn);
  if ("passed" in found) {
    return found;
  }
  if (asked.today) {
    return { passed: true, lines: [JSON.stringify(rowsAt(found.sites), undefined, 2)] };
  }
  const list = readJson(join(asked.root, LIST_FILE), listSchema);
  return list.kind === "unusable"
    ? {
        passed: false,
        lines: list.unusable.map(({ path, reason }) => `✗ ${path}: ${reasonWords(reason)}`),
      }
    : smellsReport(found.sites, list.value.thresholds, found.strays);
};

export { USAGE, codeSmellsRun };
