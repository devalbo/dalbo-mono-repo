import { shownWords } from "dalbo-brands";
import type { PortsAt } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import { type Argv, type CheckReport, folderPathSchema, unable } from "#src/report.ts";
import { listIn } from "./list.ts";
import { listingOf } from "./listing.ts";
import { lookedIn } from "./lookedIn.ts";
import { subjectsReport } from "./report.ts";
import { type Holds, subjectSchema } from "./subjects.contract.ts";

/** subject-uses, `node packages/limits/bin/subjectUses.ts [<root>]` (slice-049c): dalbo's source asked of the lint by part-rules' own rule, and each part's uses of another counted. */

export const USAGE = shownWords(
  `usage: pnpm subject-uses [<root>] [--json] | pnpm subject-uses --of <${subjectSchema.options.join("|")}>`,
);

/** What it reads through, and whose each file is. */
export interface SubjectPorts {
  readonly portsAt: PortsAt;
  readonly lintAt: LintAt;
  readonly holds: Holds;
}

/** What's asked for: the check at a root, or one part's listing in the folder it's run in; null where the words are wrong. */
const askedBy = (argv: Argv) => {
  const [first = ".", part, ...more] = argv;
  if (first === "--of") {
    const of = subjectSchema.safeParse(part).data;
    return of === undefined || more.length > 0 ? null : { root: folderPathSchema.parse("."), of };
  }
  return part !== undefined || first.startsWith("-")
    ? null
    : { root: folderPathSchema.parse(first), of: null };
};

export const subjectUsesRun = async (
  argv: Argv,
  { portsAt, lintAt, holds }: SubjectPorts,
): Promise<CheckReport> => {
  const asked = askedBy(argv);
  if (asked === null) return unable([USAGE]);
  const { root, of } = asked;
  const ports = portsAt(root);
  const read = await lookedIn(ports, (files) => lintAt(root, files), holds);
  if (read.is === "not-read") return read.report;
  if (of !== null) return listingOf(of, read.looked.found);
  const list = listIn(ports.readText);
  return list.is === "read"
    ? subjectsReport(read.looked, list.rows, read.files)
    : unable([list.why]);
};
