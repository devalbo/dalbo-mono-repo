import { gitUsesIn } from "#src/startsGit/found.ts";
import { type FakeFiles, pathsOf } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";
import type { Count, Words } from "#tests/helpers/written.ts";
import type { Way } from "./ways.ts";

/** Files given to the real lint, by starts-git's own config (slice-066): what it finds in each. */

const fileAt = (at: Count): Words => `packages/a/src/way${String(at)}.ts`;

/** Each of `ways` in a file of its own, with what the lint finds there: throws where it can't be believed. */
export const foundOnEach = (ways: readonly Way[]): readonly Way[] => {
  const files: FakeFiles = Object.fromEntries(ways.map(([text], at) => [fileAt(at), text]));
  const read = gitUsesIn(printedBy("startsGit", files), pathsOf(...Object.keys(files)));
  if (read.is === "not-read") throw new Error(read.report.lines.join("\n"));
  const byFile = Map.groupBy(read.found, ({ file }) => String(file));
  return ways.map(([text], at) => [text, (byFile.get(fileAt(at)) ?? []).map(({ is }) => is)]);
};
