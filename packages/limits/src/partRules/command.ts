import { shownWords } from "dalbo-brands";
import { type FileText, fileTextSchema, type PortsAt } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import {
  type Argv,
  type CheckReport,
  type FolderPath,
  folderPathSchema,
  unable,
} from "#src/report.ts";
import { partRulesReport } from "./check.ts";
import { partListIn } from "./list.ts";
import { lookedAt } from "./looked.ts";
import type { PartTable } from "./parts.contract.ts";
import { listToday } from "./today.ts";

/**
 * part-rules, `node packages/limits/bin/partRules.ts [<root>]` (slice-063): the source of each package that has parts, asked of the lint by
 * the rule in partRulesPlugin.ts, and judged against PART_TABLE and the root's list; or, with `--today`, the list brought down.
 */

export const USAGE = shownWords(
  "usage: node packages/limits/bin/partRules.ts [<root>] [--today] [--json]",
);

export interface PartPorts {
  readonly portsAt: PortsAt;
  readonly lintAt: LintAt;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

const TODAY = "--today";
/** The root asked for, the folder it's run in where none is; null where the words are wrong. */
const rootOf = (argv: Argv): FolderPath | null => {
  const [given = ".", ...more] = argv.filter((word) => word !== TODAY);
  return more.length > 0 || given.startsWith("-") ? null : folderPathSchema.parse(given);
};

export const partRulesRun = (argv: Argv, ports: PartPorts, table: PartTable): CheckReport => {
  const root = rootOf(argv);
  if (root === null) return unable([USAGE]);
  const at = ports.portsAt(root);
  const list = partListIn(at.readText);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  const read = lookedAt(at, (files) => ports.lintAt(root, files), table);
  if (read.is === "not-read") return read.report;
  const report = partRulesReport(read.looked, table, list.value);
  if (!argv.includes(TODAY)) return report;
  const today = listToday(read.looked.found, table, list.value);
  ports.writeList(root, fileTextSchema.parse(`${JSON.stringify(today.list, null, 2)}\n`));
  return { exit: 0, counts: report.counts, lines: today.lines };
};
