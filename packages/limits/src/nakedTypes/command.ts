import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { PortsAt, ReadText } from "#src/reading/ports.ts";
import { unable, folderPathSchema } from "#src/report.ts";
import type { Argv, CheckReport, FolderPath, RepoPath } from "#src/report.ts";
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
 * the root's own, asked of the lint by the rule in nakedTypesPlugin.ts, and judged against the root's list.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/nakedTypes.ts [<root>] [--json]");

/** What the lint prints of `files` at a root, by the check's own config. */
export type LintAt = (root: FolderPath, files: readonly RepoPath[]) => LintOutput;

/** A package's TypeScript, its tests' and config files' too, or a file at the root: not the archive's, nor a document's. */
const HELD = /^(?:packages\/.+|[^/]+)\.[cm]?tsx?$/u;

/** The list, or why it can't be read. */
type ListFrom =
  | { readonly is: "read"; readonly list: NakedList }
  | { readonly is: "not-read"; readonly report: CheckReport };

const listNotRead = (why: ShownWords): ListFrom => ({ is: "not-read", report: unable([why]) });

const listFrom = (readText: ReadText): ListFrom => {
  const text = readText(LIST_FILE);
  if (text === null) return listNotRead(shownWords(`✗ ${LIST_FILE}: not there`));
  try {
    return { is: "read", list: nakedListIn(listTextSchema.parse(text)) };
  } catch (error) {
    return listNotRead(shownWords(`✗ ${z.instanceof(Error).parse(error).message}`));
  }
};

export const nakedTypesRun = (argv: Argv, portsAt: PortsAt, lintAt: LintAt): CheckReport => {
  if (argv.length > 1) return unable([USAGE]);
  const root = folderPathSchema.parse(argv[0] ?? ".");
  const { readText, listPaths } = portsAt(root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const listed = listFrom(readText);
  if (listed.is === "not-read") return listed.report;
  const files = paths.filter((path) => HELD.test(path));
  const held = files.map((file) => heldFileSchema.parse({ file, text: readText(file) }));
  const read = nakedIn(lintAt(root, files), held);
  return read.is === "read" ? nakedReport(read.found, held, listed.list) : read.report;
};
