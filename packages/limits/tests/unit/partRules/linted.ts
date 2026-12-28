import { usesIn } from "#src/partRules/found.ts";
import type { PackageUse } from "#src/partRules/parts.contract.ts";
import { type FakeFiles, pathsOf } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";
import type { Count, Words } from "#tests/helpers/written.ts";
import { COMMANDS, NAMES } from "./asked.ts";
import type { Way } from "./ways.ts";

/** Files given to the real lint, by part-rules' own config (slice-063): what it finds each uses. */

export const linted = (files: FakeFiles): ReturnType<typeof usesIn> =>
  usesIn(printedBy("partRules", files), pathsOf(...Object.keys(files)), NAMES);

const kindOf = (use: PackageUse) => (use.is === "untold" ? use.by : use.is);

const fileAt = (at: Count): Words => `${COMMANDS}/way${String(at)}.ts`;

/** Each of `ways` in a file of its own, with what the lint finds there: throws where it can't be believed. */
export const foundOnEach = (ways: readonly Way[]): readonly Way[] => {
  const read = linted(Object.fromEntries(ways.map(([text], at) => [fileAt(at), text])));
  if (read.is === "not-read") throw new Error(read.report.lines.join("\n"));
  const byFile = Map.groupBy(read.found, ({ file }) => String(file));
  return ways.map(([text], at) => [text, (byFile.get(fileAt(at)) ?? []).map((use) => kindOf(use))]);
};
