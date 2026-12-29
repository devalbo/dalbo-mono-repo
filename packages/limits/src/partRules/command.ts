import { shownWords } from "dalbo-brands";
import type { PortsAt } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import {
  type Argv,
  type CheckReport,
  type FolderPath,
  folderPathSchema,
  unable,
} from "#src/report.ts";
import { partRulesReport } from "./check.ts";
import { lookedAt } from "./looked.ts";
import type { PartTable } from "./parts.contract.ts";

/**
 * part-rules, `node packages/limits/bin/partRules.ts [<root>]` (slice-063): the source of each package that has parts, asked of the lint by
 * the rule in partRulesPlugin.ts, and judged against PART_TABLE.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/partRules.ts [<root>] [--json]");

export interface PartPorts {
  readonly portsAt: PortsAt;
  readonly lintAt: LintAt;
}

/** The root asked for, the folder it's run in where none is; null where the words are wrong. */
const rootOf = (argv: Argv): FolderPath | null => {
  const [given = ".", ...more] = argv;
  return more.length > 0 || given.startsWith("-") ? null : folderPathSchema.parse(given);
};

export const partRulesRun = async (
  argv: Argv,
  ports: PartPorts,
  table: PartTable,
): Promise<CheckReport> => {
  const root = rootOf(argv);
  if (root === null) return unable([USAGE]);
  const read = await lookedAt(ports.portsAt(root), (files) => ports.lintAt(root, files), table);
  return read.is === "read" ? partRulesReport(read.looked, table) : read.report;
};
