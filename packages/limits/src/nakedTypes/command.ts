import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { PortsAt, ReadText } from "#src/ports.ts";
import { unable, folderPathSchema } from "#src/report.ts";
import type { CheckReport, FolderPath, RepoPath } from "#src/report.ts";
import { nakedReport } from "./check.ts";
import { nakedIn } from "./found.ts";
import { LIST_FILE, nakedListIn } from "./list.ts";
import {
  heldFileSchema,
  type LintOutput,
  listTextSchema,
  type NakedList,
} from "./naked.contract.ts";

/**
 * naked-types, `node packages/limits/bin/nakedTypes.ts [<root>]` (slice-038b): every TypeScript file of a package, and
 * the root's own, asked of the lint by the rule in plugin.ts, and judged against the root's list.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/nakedTypes.ts [<root>] [--json]");

/** What the lint prints of `files` at a root, by the check's own config. */
export type LintAt = (root: FolderPath, files: readonly RepoPath[]) => LintOutput;

/** A package's TypeScript, its tests' and config files' too, or a file at the root: not the archive's, nor a document's. */
const HELD = /^(?:packages\/.+|[^/]+)\.[cm]?tsx?$/u;

const listFrom = (readText: ReadText): NakedList | CheckReport => {
  const text = readText(LIST_FILE);
  if (text === null) return unable([shownWords(`✗ ${LIST_FILE}: not there`)]);
  try {
    return nakedListIn(listTextSchema.parse(text));
  } catch (thrown) {
    return unable([shownWords(`✗ ${z.instanceof(Error).parse(thrown).message}`)]);
  }
};

export const nakedTypesRun = (
  argv: readonly unknown[],
  portsAt: PortsAt,
  lintAt: LintAt,
): CheckReport => {
  if (argv.length > 1) return unable([USAGE]);
  const root = folderPathSchema.parse(argv[0] ?? ".");
  const { readText, listPaths } = portsAt(root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = listFrom(readText);
  if ("exit" in list) return list;
  const files = paths.filter((path) => HELD.test(path));
  const held = files.map((file) => heldFileSchema.parse({ file, text: readText(file) }));
  const read = nakedIn(lintAt(root, files), held);
  return read.is === "read" ? nakedReport(read.found, held, list) : read.report;
};
