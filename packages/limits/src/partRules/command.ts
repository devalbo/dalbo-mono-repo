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
import type { StoreNamedTable } from "./storeNamed.contract.ts";
import { storeNamedReport } from "#src/partRules/storeNamed/report.ts";

/**
 * part-rules, `node packages/limits/bin/partRules.ts [<root>]` (slice-063): the source of each package that has parts, asked of the lint by
 * the two rules in partRulesPlugin.ts, and judged against PART_TABLE and STORE_NAMED_TABLE (slice-062e), in one report.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/partRules.ts [<root>] [--json]");

export interface PartPorts {
  readonly portsAt: PortsAt;
  readonly lintAt: LintAt;
}

/** What each rule lets by. */
export interface PartTables {
  readonly parts: PartTable;
  readonly stores: StoreNamedTable;
}

/** Two reports as one, each with its own summary: it fails where either does. */
const bothOf = (one: CheckReport, other: CheckReport): CheckReport => ({
  exit: one.exit === 0 ? other.exit : one.exit,
  lines: [...one.lines, ...other.lines],
  counts: [...one.counts, ...other.counts],
});

/** The root asked for, the folder it's run in where none is; null where the words are wrong. */
const rootOf = (argv: Argv): FolderPath | null => {
  const [given = ".", ...more] = argv;
  return more.length > 0 || given.startsWith("-") ? null : folderPathSchema.parse(given);
};

export const partRulesRun = async (
  argv: Argv,
  ports: PartPorts,
  tables: PartTables,
): Promise<CheckReport> => {
  const root = rootOf(argv);
  if (root === null) return unable([USAGE]);
  const read = await lookedAt(
    ports.portsAt(root),
    (files) => ports.lintAt(root, files),
    tables.parts,
  );
  if (read.is === "not-read") return read.report;
  return bothOf(
    partRulesReport(read.looked, tables.parts),
    storeNamedReport(read.stores, tables.stores),
  );
};
