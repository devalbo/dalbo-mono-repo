import type { CheckReport } from "dalbo-limits";
import { subjectUsesRun } from "#src/partRules/subjects/command.ts";
import {
  type Holds,
  holdsSchema,
  PROGRAMS,
  type Subject,
  subjectSchema,
} from "#src/partRules/subjects/subjects.contract.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";
import { type Count, keptNowhere, type Words } from "#tests/helpers/written.ts";

/** A made-up dalbo for subject-uses' tests, its files given to the real lint (slice-049c): a folder a part, and the program's own paths. */

export const SRC = "packages/dalbo/src";
export const LIST = "subject-uses.approved.json";
export const MANIFEST = "packages/dalbo/package.json";
const PARTS = subjectSchema.exclude(["program"]).options;

/** Each part's folder is by its name. */
export const HOLDS: Holds = holdsSchema.parse(
  PARTS.map((subject) => ({ path: `${SRC}/${subject}`, subject })),
);

/** A file of each part: the program's is the catalog. */
export const fileOf = (part: Subject): Words =>
  part === "program" ? `${SRC}/catalog/catalog.ts` : `${SRC}/${part}/a.ts`;

export type Row = readonly [subject: Words, uses: Words, most: Count];
export const listText = (...rows: readonly Row[]): Words =>
  JSON.stringify({
    approvedBy: [APPROVAL],
    rows: rows.map(([subject, uses, most]) => ({ subject, uses, most })),
  });

export const manifestText = (imports: Readonly<Record<Words, Words>>): Words =>
  JSON.stringify({ name: "dalbo", imports });

/** Every path that's held has a file in it, none uses another, and the list is empty. */
export const REPO: FakeFiles = {
  [LIST]: listText(),
  [MANIFEST]: manifestText({ "#src/*.ts": "./src/*.ts", "#bin/*.ts": "./bin/*.ts" }),
  ...Object.fromEntries(
    PROGRAMS.map((path) => [path.endsWith(".ts") ? path : `${path}/a.ts`, "export {};"]),
  ),
  ...Object.fromEntries(PARTS.map((part) => [fileOf(part), "export {};"])),
};

const lintable = (files: FakeFiles, asked: readonly Words[]): FakeFiles =>
  Object.fromEntries(Object.entries(files).filter(([file]) => asked.includes(file)));

/** The command, over the made-up repo with `files` in it. */
export const ranOver = (
  files: FakeFiles,
  argv: readonly Words[],
  holds: Holds,
): Promise<CheckReport> => {
  const repo = { ...REPO, ...files };
  return subjectUsesRun(argv, {
    portsAt: fakePortsAt(fakePorts(repo, "git lists them"), keptNowhere()),
    lintAt: (_root, asked) => printedBy("partRules", lintable(repo, asked.map(String))),
    holds,
  });
};
/** The check, over the same. */
export const checked = (files: FakeFiles): Promise<CheckReport> => ranOver(files, [], HOLDS);
