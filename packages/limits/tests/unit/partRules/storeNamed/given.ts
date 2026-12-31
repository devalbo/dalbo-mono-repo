import type { CheckReport, FolderPath, RepoPath } from "dalbo-limits";
import { partRulesRun } from "#src/partRules/command.ts";
import { partTableSchema } from "#src/partRules/parts.contract.ts";
import {
  STORE_NAMED_TABLE,
  type StoreNamedTable,
  type StoreNaming,
  storeNamedTableSchema,
  storeNamingSchema,
} from "#src/partRules/storeNamed.contract.ts";
import { storesNamedIn } from "#src/partRules/storeNamed/found.ts";
import { storeNamedReport } from "#src/partRules/storeNamed/report.ts";
import { type FakeFiles, fakePorts, fakePortsAt, pathsOf } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";
import type { Count, Words } from "#tests/helpers/written.ts";
import type { Asking } from "./ways.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/**
 * What `store-named`'s tests are given (slice-062e, Design 6). **It's the one place that has a name the contract doesn't:** `storesNamedIn`, which
 * reads what the lint printed; `storeNamedReport`, the contract's `StoreNamedReport`; and how `partRulesRun` is given the two tables.
 */

export const SOURCE = "packages/dalbo/src";
export const A = `${SOURCE}/pages/a.ts`;
export const B = `${SOURCE}/pages/b.ts`;
export const FOLDER = `${SOURCE}/commands/store`;
export const FILE = `${SOURCE}/cli/initCli.ts`;

export const tableOf = (...places: readonly Words[]): StoreNamedTable =>
  storeNamedTableSchema.parse(places.map((at) => ({ at, till: "it-stays", why: "a test's" })));

export const naming = (file: Words, line: Count, is: StoreNaming["is"]): StoreNaming =>
  storeNamingSchema.parse({ is, file, line, named: "sqlite" });

/** `found` judged, by a table with a row for each of `places`. */
export const judged = (
  found: readonly StoreNaming[],
  held: readonly Words[],
  places: readonly Words[],
): CheckReport => storeNamedReport({ found, held: pathsOf(...held) }, tableOf(...places));

/** The files of `files` that name a store where our own table lets none, as the real lint finds them. */
export const refusedByOurs = (files: FakeFiles): readonly Words[] => {
  const held = pathsOf(...Object.keys(files));
  const { counts } = storeNamedReport({ found: namedIn(files), held }, STORE_NAMED_TABLE);
  return counts.map(({ in: at }) => at);
};

/** Each naming the real lint finds in `files`: throws where it can't be believed. */
export const namedIn = (files: FakeFiles): readonly StoreNaming[] => {
  const read = storesNamedIn(printedBy("partRules", files), pathsOf(...Object.keys(files)));
  if (read.is === "not-read") throw new Error(read.report.lines.join("\n"));
  return read.found;
};

const fileAt = (at: Count): Words => `${SOURCE}/pages/way${String(at)}.ts`;

/** One way, with what each naming in it is. */
type Told = readonly [text: Words, is: readonly StoreNaming["is"][]];

/** Each of `ways` in a file of its own, with what each naming found there is. */
export const foundOnEach = (ways: readonly Asking[]): readonly Told[] => {
  const files = Object.fromEntries(ways.map(([text], at) => [fileAt(at), text]));
  const byFile = Map.groupBy(namedIn(files), ({ file }) => String(file));
  return ways.map(([text], at) => [text, (byFile.get(fileAt(at)) ?? []).map(({ is }) => is)]);
};

/** The same of what each should have: `is`, as many times as it asks. */
export const asWritten = (ways: readonly Asking[], is: StoreNaming["is"]): readonly Told[] =>
  ways.map(([text, length]) => [text, Array.from({ length }, () => is)]);

const PARTS = partTableSchema.parse({
  parts: ["packages/dalbo/src", "packages/dalbo/bin", "packages/facts"].map((folder) => ({
    folder,
    uses: ["dalbo-facts"],
  })),
  mayWorkOut: [],
  kept: [{ packages: ["dalbo-store-json"], instead: "ask the interface" }],
});

const MANIFESTS = {
  "packages/dalbo/package.json": '{ "name": "dalbo" }',
  "packages/facts/package.json": '{ "name": "dalbo-facts" }',
};

/** The whole of `part-rules` over a made-up repo, git stood in and the lint real. `FILE` is let name a store, and does. */
export const ranOver = (files: FakeFiles): Promise<CheckReport> => {
  const repo = { [FILE]: 'const a = "sqlite";', "packages/facts/src/a.ts": "", ...files };
  const ports = {
    portsAt: fakePortsAt(
      fakePorts({ ...MANIFESTS, "packages/dalbo/bin/dalbo.ts": "", ...repo }, "git lists them"),
      keptNowhere(),
    ),
    lintAt: (_root: FolderPath, asked: readonly RepoPath[]) =>
      printedBy(
        "partRules",
        Object.fromEntries(
          asked.map((path) => [path, new Map(Object.entries(repo)).get(path) ?? ""]),
        ),
      ),
  };
  return partRulesRun([], ports, { parts: PARTS, stores: tableOf(FILE) });
};
