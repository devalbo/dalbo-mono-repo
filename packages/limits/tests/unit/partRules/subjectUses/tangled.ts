import type { CheckReport } from "dalbo-limits";
import type { z } from "zod";
import { subjectUsesRun } from "#src/partRules/subjects/command.ts";
import {
  holdsSchema,
  type Subject,
  subjectSchema,
} from "#src/partRules/subjects/subjects.contract.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** A small dalbo of eight parts, looked at whole: the real lint, and the check as `pnpm subject-uses` runs it (slice-049c). */

export const SRC = "packages/dalbo/src";
/** The program's own, by the contract; and any other part's folder, by its name. */
const PROGRAM = `${SRC}/catalog/commands`;
export const PARTS: readonly Subject[] = subjectSchema.options;

/** A path that a test's `HOLDS` has, and whose it is. */
export type Held = z.input<typeof holdsSchema>[number];
const HELD: readonly Held[] = PARTS.filter((part) => part !== "program").map((part) => ({
  path: `${SRC}/${part}`,
  subject: part,
}));

export const folderOf = (part: Subject): Words => (part === "program" ? PROGRAM : `${SRC}/${part}`);
/** What each part has for the others to use. */
export const givenBy = (part: Subject): Words => `${folderOf(part)}/given.ts`;
/** The same, as dalbo's own files ask for it. */
export const askedAs = (path: Words): Words => path.replace(SRC, "#src");

const GIVEN = "export type Given = 1;\nexport const given = 1;\n";
const PACKAGE = JSON.stringify({ name: "dalbo", imports: { "#src/*.ts": "./src/*.ts" } });

/** The rest of what the contract names as the program's, so that none of it is gone. */
const OTHERS = [
  "packages/dalbo/bin/dalbo.ts",
  ...[
    "adapters/facts",
    "adapters/node",
    "catalog/catalog",
    "catalog/sliksOptions",
    "catalog/usagePage",
    "cli/commands",
    "cli/factsCli",
    "cli/initCli",
    "cli/migrateCli",
    "cli/relayCli",
    "cli/renderSlices",
    "cli/runsCli",
    "cli/slicePrint",
    "pages/kinds",
    "pages/renderCli",
    "pages/views/viewCli",
  ].map((name) => `${SRC}/${name}.ts`),
];

/** Every part with one file that uses nothing. */
export const APART: FakeFiles = {
  "packages/dalbo/package.json": PACKAGE,
  ...Object.fromEntries(
    [...PARTS.map((part) => givenBy(part)), ...OTHERS].map((at) => [at, GIVEN]),
  ),
};

/** A row, as the list has it. */
export type Row = readonly [subject: Subject, uses: Subject, most: Count];

const listOf = (rows: readonly Row[]): Words =>
  JSON.stringify({
    approvedBy: [
      {
        approver: "devalbo",
        at: "2026-12-30T04:57:14.013Z",
        asked: "is it approved?",
        words: "yes",
      },
    ],
    rows: rows.map(([subject, uses, most]) => ({ subject, uses, most })),
  });

/** What a test's dalbo is, besides its parts apart. */
export interface Tangled {
  readonly files: FakeFiles;
  readonly rows?: readonly Row[];
  readonly held?: readonly Held[];
  readonly argv?: readonly Words[];
}

/** What the check says of it. */
export const checked = (dalbo: Tangled): Promise<CheckReport> => {
  const list = listOf(dalbo.rows ?? []);
  const ports = fakePorts({ ...APART, "subject-uses.approved.json": list, ...dalbo.files });
  return subjectUsesRun(dalbo.argv ?? [], {
    portsAt: fakePortsAt(ports),
    lintAt: (_root, asked) =>
      printedBy(
        "partRules",
        Object.fromEntries(asked.map((path) => [path, ports.readText(path) ?? ""])),
      ),
    holds: holdsSchema.parse([...HELD, ...(dalbo.held ?? [])]),
  });
};

/** Each pair it counted, and how many files of it. */
export const pairsOf = ({ counts }: CheckReport): readonly (readonly [Words, Count])[] =>
  [...Map.groupBy(counts, (each) => String(each.of))].map(([pair, each]) => [pair, each.length]);
