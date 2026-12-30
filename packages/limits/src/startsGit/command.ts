import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type FiledRow, filedRowsIn, filedTextSchema } from "#src/reading/filedList.ts";
import type { PortsAt, ReadText } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import { type Argv, type CheckReport, folderPathSchema, unable } from "#src/report.ts";
import { LIST_FILE, startsGitReport } from "./check.ts";
import { gitUsesIn } from "./found.ts";

/**
 * starts-git, `node packages/limits/bin/startsGit.ts [<root>]` (slice-066, Design 8): each package's own TypeScript and its configs, the root's,
 * and dalbo's two folders of programs that are kept with its tests; but for git's own package, whose suite is the one place under `tests/` that may
 * start real git. Asked of the lint, and judged against the
 * root's list.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/startsGit.ts [<root>] [--json]");

/** Other files under `tests/` are left out: they put a stand-in on the PATH by git's name, and make git's files for it. */
const HELD =
  /^(?!packages\/version-control-git\/)(?:packages\/[^/]+\/(?:(?:src|bin|shared-test)\/.+|[^/]+)|packages\/dalbo\/tests\/(?:tags|stress)\/.+|[^/]+)\.[cm]?tsx?$/u;

/** The list, or why it can't be read. */
type ListFrom =
  | { readonly is: "read"; readonly rows: readonly FiledRow[] }
  | { readonly is: "not-read"; readonly why: ShownWords };

const listFrom = (readText: ReadText): ListFrom => {
  const text = readText(LIST_FILE);
  if (text === null) return { is: "not-read", why: shownWords(`✗ ${LIST_FILE}: not there`) };
  try {
    return { is: "read", rows: filedRowsIn(LIST_FILE, filedTextSchema.parse(text)) };
  } catch (error) {
    const { message } = z.instanceof(Error).parse(error);
    return { is: "not-read", why: shownWords(`✗ ${message}`) };
  }
};

export const startsGitRun = async (
  argv: Argv,
  portsAt: PortsAt,
  lintAt: LintAt,
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([USAGE]);
  const root = folderPathSchema.parse(argv[0] ?? ".");
  const { readText, listPaths } = portsAt(root);
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ the root's files couldn't be listed")]);
  const listed = listFrom(readText);
  if (listed.is === "not-read") return unable([listed.why]);
  const held = paths.filter((path) => HELD.test(path));
  const read = gitUsesIn(lintAt(root, held), held);
  return read.is === "read" ? startsGitReport(read.found, held, listed.rows) : read.report;
};
