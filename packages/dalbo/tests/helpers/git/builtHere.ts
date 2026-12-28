import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { durationMsSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { onTestFinished } from "vitest";
import { z } from "zod";
import {
  type BuildName,
  buildNameSchema,
  type InUse,
  inUseSchema,
} from "#src/workspace/shipped/builtHere.contract.ts";
import { passed } from "#tests/helpers/jsonStoreHeld.ts";
import { buildHere } from "./builtDalbo.ts";

/** A `dist/` of a test's own, and what's in it (slice-045d). */

export const freshDist = (): FilePath =>
  filePathSchema.parse(join(tempFolder("dalbo-dist-"), "dist"));
export const listIn = async (dist: FilePath): Promise<InUse> => {
  const text = await readFile(join(dist, "in-use.json"), "utf8");
  return inUseSchema.parse(JSON.parse(text));
};
export const inIt = async (dist: FilePath): Promise<readonly ShownWords[]> => {
  const names = await readdir(dist);
  return names.toSorted().map((name) => shownWords(name));
};
export const binOf = (dist: FilePath, name: BuildName): FilePath =>
  filePathSchema.parse(join(dist, name, "app", "bin", "dalbo.mjs"));

/** One build put in use, where `dist/` had what it was till slice-045d, and something of somebody's; and what was said. */
interface First {
  readonly dist: FilePath;
  readonly said: ShownWords;
}
const firstBuilt = async (): Promise<First> => {
  const dist = freshDist();
  await mkdir(join(dist, "app", "bin"), { recursive: true });
  await writeFile(join(dist, "build.json"), "{}");
  await writeFile(join(dist, "mine.txt"), "mine");
  const ran = await buildHere(dist, [], null);
  return { dist, said: shownWords(passed(ran).stdout) };
};

/** Built once, by the first test that asks. */
const BUILT = new Map<"first", Promise<First>>();
const first = (): Promise<First> => {
  const built = BUILT.get("first") ?? firstBuilt();
  BUILT.set("first", built);
  return built;
};

interface Copied extends First {
  readonly name: BuildName;
}
/** How long a copy may take to remove: with its libraries it's 87 MB, on a loaded computer. */
const REMOVED_MS = durationMsSchema.parse(60_000);
/**
 * A copy of it, for one test. Its links are kept as they are, since none leads out of the build. Removed as its test ends: all of
 * them left to the file's end are more than the preset's cleanup has time for.
 */
export const copied = async (): Promise<Copied> => {
  const made = await first();
  const dist = freshDist();
  onTestFinished(() => rm(dist, { recursive: true, force: true }), REMOVED_MS);
  await cp(made.dist, dist, { recursive: true, verbatimSymlinks: true });
  const { builds } = await listIn(dist);
  const [name] = z.tuple([buildNameSchema]).parse(builds);
  return { dist, name, said: made.said };
};

/** What was done to a build, so it can't run. */
export type Broken = "its libraries gone" | "its build.json cut short";
const broke = (build: FilePath, how: Broken): Promise<void> =>
  how === "its libraries gone"
    ? rm(join(build, "node_modules"), { recursive: true })
    : writeFile(join(build, "build.json"), '{ "builtAt": ');

interface TwoAfter {
  readonly broken: BuildName;
  readonly last: BuildName;
}
/** Two builds put in use after the one that's there: one broken, then a whole one. */
export const twoAfter = async ({ dist, name }: Copied, how: Broken): Promise<TwoAfter> => {
  const broken = buildNameSchema.parse(`${"b".repeat(12)}-20261228T100000000Z`);
  const last = buildNameSchema.parse(`${"c".repeat(12)}-20261228T110000000Z`);
  const brokenAt = filePathSchema.parse(join(dist, broken));
  await cp(join(dist, name), brokenAt, { recursive: true, verbatimSymlinks: true });
  await cp(join(dist, name), join(dist, last), { recursive: true, verbatimSymlinks: true });
  await broke(brokenAt, how);
  await writeFile(
    join(dist, "in-use.json"),
    JSON.stringify({ builds: [name, broken, last], left: [] }),
  );
  return { broken, last };
};
