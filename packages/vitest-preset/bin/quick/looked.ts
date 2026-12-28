import { globSync } from "node:fs";
import { editedTests } from "#src/quick/edited.ts";
import { noTestKnown } from "#src/quick/owner.ts";
import type { branchSchema, QuickRun } from "#src/quick/quick.contract.ts";
import { reachWith } from "#src/quick/reach.ts";
import type { Inferred } from "dalbo-brands";
import {
  changedSince,
  ownerOf,
  packages,
  ROOT,
  spansNow,
  testsKept,
  textOf,
  withUnitTests,
} from "./given.ts";

/** What `pnpm quick` finds before it runs anything: what has changed, and which of it has no test it knows (slice-031g). */

type Package = (typeof packages)[number];
type Changed = Awaited<ReturnType<typeof changedSince>>;

/** The packages somebody typed, by name or by folder. */
export const askedOf = (typed: readonly (typeof process.argv)[number][]): readonly Package[] =>
  typed.map((name) => {
    const found = packages.find((one) => String(one.name) === name || one.folder === name);
    if (found === undefined)
      throw new Error(`no package ${name}: ${packages.map((one) => one.name).join(", ")}`);
    return found;
  });

interface Looked extends Pick<QuickRun, "edited" | "notLookedAt" | "noTestFor"> {
  readonly files: Changed;
  readonly changed: readonly Package["name"][];
  readonly spans: Awaited<ReturnType<typeof spansNow>>;
  readonly tested: Awaited<ReturnType<typeof testsKept>>;
}

/** The changed code no test is known for. */
const noTestIn = (files: Changed): QuickRun["noTestFor"] => {
  const tests = globSync("packages/*/tests/**/*.ts", { cwd: ROOT }).map((file) => textOf(file));
  return files
    .filter(({ path, lines }) => lines !== "deleted" && noTestKnown(path, withUnitTests, tests))
    .map(({ path }) => path);
};

/** The package's folder a file is in; undefined for one in none. */
const folderIn = (path: Changed[number]["path"]) => {
  const [top, folder, inside] = path.split("/");
  return top === "packages" && inside !== undefined ? folder : undefined;
};

export const lookedAt = async (
  base: Inferred<typeof branchSchema>,
  asked: readonly Package[],
): Promise<Looked> => {
  const [files, owner, spans, tested] = await Promise.all([
    changedSince(base),
    ownerOf(),
    spansNow(),
    testsKept(base),
  ]);
  const reachOf = reachWith((path) => owner(path) !== undefined);
  const inPackages = files.filter(({ path }) => reachOf(path) === "package");
  const folders = new Set([
    ...asked.map(({ folder }) => folder),
    ...inPackages.map(({ path }) => folderIn(path) ?? owner(path)),
  ]);
  return {
    files,
    spans,
    tested,
    changed: packages.filter(({ folder }) => folders.has(folder)).map((one) => one.name),
    edited: editedTests(files, (path) => spans[path] ?? []),
    noTestFor: noTestIn(inPackages),
    notLookedAt: files.map(({ path }) => path).filter((path) => reachOf(path) === "not-looked-at"),
  };
};
